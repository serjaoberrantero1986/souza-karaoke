// Pure lab policy. The service must verify the project and current job first.
export function playable({mode, sourceAvailable, activeId, result}) {
  if (mode === 'direct') return sourceAvailable === true;
  return mode === 'prepared' && !!activeId && result?.id === activeId &&
    result.status === 'completed' && result.playable === true &&
    result.tracks === 3 && result.validTiming === true && result.integrity === true;
}
