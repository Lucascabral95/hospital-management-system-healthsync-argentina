import { FormControl, FormGroup, Validators } from '@angular/forms';
import FormUtils from './form-utils';

describe('FormUtils', () => {

  describe('isValidField', () => {
    let form: FormGroup;

    beforeEach(() => {
      form = new FormGroup({
        name: new FormControl('test', [Validators.required]),
        email: new FormControl('', [Validators.required])
      });
    });

    it('debe retornar FALSE/NULL si el control no ha sido tocado (touched) aunque tenga error', () => {
      const result = FormUtils.isValidField(form, 'email');
      expect(result).toBeFalsy();
    });

    it('debe retornar TRUE si el control tiene error y fue tocado', () => {
      form.get('email')?.markAsTouched();

      const result = FormUtils.isValidField(form, 'email');
      expect(result).toBeTrue();
    });

    it('debe retornar NULL/FALSE si el control es válido (incluso si está tocado)', () => {
      form.get('name')?.markAsTouched();

      const result = FormUtils.isValidField(form, 'name');
      expect(result).toBeFalsy();
    });
  });

  describe('getTextError', () => {

    it('debe retornar mensaje para "required"', () => {
      const errors = { required: true };
      expect(FormUtils.getTextError(errors)).toBe('Este campo es requerido');
    });

    it('debe retornar mensaje para "pattern"', () => {
      const errors = { pattern: true };
      expect(FormUtils.getTextError(errors)).toBe('El valor ingresado no cumple con el patrón de validación');
    });

    it('debe retornar mensaje para "minlength" con interpolación', () => {
      const errors = { minlength: { requiredLength: 5, actualLength: 3 } };
      expect(FormUtils.getTextError(errors)).toBe('Mínimo de 5 caracteres.');
    });

    it('debe retornar mensaje para "min" con interpolación', () => {
      const errors = { min: { min: 18, actual: 10 } };
      expect(FormUtils.getTextError(errors)).toBe('Valor mínimo de 18');
    });

    it('debe retornar mensaje para "email"', () => {
      const errors = { email: true };
      expect(FormUtils.getTextError(errors)).toContain('no es un correo electrónico');
    });

    it('debe retornar mensaje para "emailTaken"', () => {
      const errors = { emailTaken: true };
      expect(FormUtils.getTextError(errors)).toContain('ya está siendo usado');
    });

    it('debe retornar mensaje para "noStrider"', () => {
      const errors = { noStrider: true };
      expect(FormUtils.getTextError(errors)).toContain('No se puede usar el username de strider');
    });

    it('debe retornar mensaje por defecto para errores desconocidos', () => {
      const errors = { errorDesconocido: true };
      expect(FormUtils.getTextError(errors)).toBe('Error de validación no controlado errorDesconocido');
    });

    it('debe retornar null si no hay errores', () => {
      expect(FormUtils.getTextError({})).toBeNull();
    });
  });

  describe('getFieldError', () => {
    let form: FormGroup;

    beforeEach(() => {
      form = new FormGroup({
        age: new FormControl(10, [Validators.min(18)]),
        bio: new FormControl('Hola')
      });
    });

    it('debe retornar el mensaje de error correcto de un control existente inválido', () => {
      const errorMsg = FormUtils.getFieldError(form, 'age');
      expect(errorMsg).toBe('Valor mínimo de 18');
    });

    it('debe retornar null si el control es válido', () => {
      const errorMsg = FormUtils.getFieldError(form, 'bio');
      expect(errorMsg).toBeNull();
    });

    it('debe retornar null si el control NO existe en el formulario', () => {
      const errorMsg = FormUtils.getFieldError(form, 'direccion_inexistente');
      expect(errorMsg).toBeNull();
    });
  });
});
