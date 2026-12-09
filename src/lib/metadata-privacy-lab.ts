import { LAB_SAMPLE_MAP, LAB_SAMPLES } from '../data/metadata-privacy-lab';
import type {
  LabCounters,
  LabSampleId,
  LabSampleRecord,
  LabSimulationState,
} from '../data/types';

export const DEFAULT_LAB_SAMPLE_ID: LabSampleId = 'image';

export function isValidLabSampleId(value: string): value is LabSampleId {
  return LAB_SAMPLE_MAP.has(value as LabSampleId);
}

export function getLabSample(sampleId: string): LabSampleRecord {
  if (isValidLabSampleId(sampleId)) {
    return LAB_SAMPLE_MAP.get(sampleId)!;
  }
  return LAB_SAMPLES[0];
}

export function createInitialLabState(
  sampleId: LabSampleId = DEFAULT_LAB_SAMPLE_ID,
): LabSimulationState {
  const resolved = isValidLabSampleId(sampleId) ? sampleId : DEFAULT_LAB_SAMPLE_ID;
  return {
    selectedSampleId: resolved,
    sanitized: false,
  };
}

export function selectLabSample(
  state: LabSimulationState,
  nextSampleId: string,
): LabSimulationState {
  if (!isValidLabSampleId(nextSampleId)) {
    return state;
  }
  return {
    selectedSampleId: nextSampleId,
    sanitized: false,
  };
}

export function simulateLabSanitization(state: LabSimulationState): LabSimulationState {
  if (state.sanitized) {
    return state;
  }
  return {
    ...state,
    sanitized: true,
  };
}

export function resetLabState(state: LabSimulationState): LabSimulationState {
  if (!state.sanitized) {
    return state;
  }
  return {
    ...state,
    sanitized: false,
  };
}

export function getLabCounters(state: LabSimulationState): LabCounters {
  const sample = getLabSample(state.selectedSampleId);
  const totalFields = sample.fields.length;
  const totalDesignated = sample.fields.filter((f) => f.designatedForRemoval).length;

  return {
    totalFields,
    sensitiveRemaining: state.sanitized ? 0 : totalDesignated,
    removedCount: state.sanitized ? totalDesignated : 0,
    totalDesignated,
  };
}
