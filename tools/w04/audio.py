"""Linux lab only. Three silent stereo planes. SDL dummy sink, no sound card."""
import ctypes as C
import gc
import json
import os
import time
from pathlib import Path

os.environ["SDL_AUDIODRIVER"] = "dummy"
s = C.CDLL("libSDL2-2.0.so.0")
rate, seconds, stride = 48000, 60, 8

class Spec(C.Structure):
    _fields_ = [('freq',C.c_int),('format',C.c_uint16),('channels',C.c_uint8),
                ('silence',C.c_uint8),('samples',C.c_uint16),('padding',C.c_uint16),
                ('size',C.c_uint32),('callback',C.c_void_p),('userdata',C.c_void_p)]

s.SDL_GetError.restype = C.c_char_p
s.SDL_QueueAudio.argtypes = [C.c_uint32,C.c_void_p,C.c_uint32]
def check(ok):
    if not ok:
        raise RuntimeError(s.SDL_GetError())

def rss():
    return int(Path('/proc/self/statm').read_text().split()[1])*os.sysconf('SC_PAGE_SIZE')

def trial(number):
    wanted = Spec(rate, 0x8120, 2, 0, 480)
    dev = s.SDL_OpenAudioDevice(None, 0, C.byref(wanted), None, 0)
    check(dev)
    rows = []
    start = time.monotonic_ns()
    before = rss()
    planes = [C.create_string_buffer(rate*seconds*stride) for _ in range(3)]
    # Force physical pages even if calloc initially shares zero pages.
    for buf in planes:
        C.memset(buf,0,C.sizeof(buf))
    del buf
    loaded = rss()
    peak = loaded
    def phase(name, offset, count, paused=False):
        nonlocal peak
        s.SDL_PauseAudioDevice(dev,1)
        if not paused:
            s.SDL_ClearQueuedAudio(dev)
            # One timeline only: each input is silent. No DSP or actual mixing.
            check(s.SDL_QueueAudio(dev,C.byref(planes[0],offset*rate*stride),
                                   (seconds-offset)*rate*stride)==0)
            s.SDL_PauseAudioDevice(dev,0)
        t = time.monotonic()
        for i in range(count+1):
            time.sleep(max(0,t+i/10-time.monotonic()))
            left = s.SDL_GetQueuedAudioSize(dev)
            rows.append([name,round((time.monotonic_ns()-start)/1e6,3),
                         round(seconds*1000-left*1000/(stride*rate),3)])
            peak=max(peak,rss())
    try:
        phase('play',0,300)
        phase('pause',0,30,True)
        phase('seek',10,10)
        phase('restart',0,10)
        phase('end',59,15)
    finally:
        s.SDL_CloseAudioDevice(dev)
    del planes
    gc.collect()
    return dict(trial=number, rssBytes=[before,loaded,peak,rss()], samples=rows)

if __name__=='__main__':
    check(s.SDL_Init(0x10)==0)
    try:
        for i in range(1,4):
            print(json.dumps(trial(i),separators=(',',':')),flush=True)
    finally:
        s.SDL_Quit()
