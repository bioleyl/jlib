export function formDisabledState(schedule: (draw: () => void) => void, draw: () => void) {
  let disabledByForm = false;
  return {
    isOff(ownDisabled: boolean): boolean {
      return ownDisabled || disabledByForm;
    },
    setByForm(disabled: boolean): void {
      disabledByForm = disabled;
      schedule(draw);
    },
  };
}
