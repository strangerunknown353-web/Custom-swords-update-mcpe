export class ActionFormData { title() { return this; } body() { return this; } button() { return this; } divider() { return this; } header() { return this; } label() { return this; } async show() { return { canceled: true }; } }
export class MessageFormData extends ActionFormData { button1() { return this; } button2() { return this; } }
export class ModalFormData extends ActionFormData { toggle() { return this; } dropdown() { return this; } slider() { return this; } textField() { return this; } submitButton() { return this; } }
export const FormCancelationReason = { UserBusy: 'UserBusy', UserClosed: 'UserClosed' };
