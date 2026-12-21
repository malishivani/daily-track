import {
  AbstractControl,
  ValidationErrors,
  ValidatorFn
} from '@angular/forms';

export const timeRangeValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {

  const startTime = control.get('startTime')?.value;

  const endTime = control.get('endTime')?.value;

  if (!startTime || !endTime) {
    return null;
  }

  if (endTime <= startTime) {
    return {
      invalidTimeRange: true
    };
  }

  return null;

};
