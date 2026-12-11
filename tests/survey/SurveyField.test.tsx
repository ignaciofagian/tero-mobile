import React, { useState } from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { SurveyField, initialValue, type FieldValue } from '../../src/features/survey/SurveyField';
import { forms, type FormField } from '../../src/mock/data';

/** Envuelve el campo controlado con estado real, como en la pantalla. */
function Harness({ field }: { field: FormField }) {
  const [value, setValue] = useState<FieldValue>(initialValue(field));
  return <SurveyField field={field} value={value} onChange={setValue} />;
}

const monitoreo = forms['form-monitoreo'];
const selectField = monitoreo.fields.find((f) => f.id === 'fenologia')!;
const numberField = monitoreo.fields.find((f) => f.id === 'afectado')!;
const imageField = monitoreo.fields.find((f) => f.id === 'fotos')!;
const signatureField = monitoreo.fields.find((f) => f.id === 'firma')!;
const booleanField: FormField = { id: 'confirma', type: 'boolean', label: '¿Confirma?' };

describe('SurveyField — interactividad del formulario', () => {
  it('un select permite cambiar la opción elegida', async () => {
    const { getByTestId, getByText, queryByText } = await render(<Harness field={selectField} />);

    // Arranca con el valor de ejemplo y sin la nueva opción visible.
    expect(getByText('R5.3')).toBeTruthy();
    expect(queryByText('R1')).toBeNull();

    // Abre la hoja de opciones y elige otra.
    await fireEvent.press(getByTestId('field-fenologia'));
    await fireEvent.press(getByTestId('option-fenologia-R1'));

    // El valor mostrado cambió al elegido.
    expect(getByText('R1')).toBeTruthy();
  });

  it('un campo numérico acepta lo que se escribe', async () => {
    const { getByTestId } = await render(<Harness field={numberField} />);
    const input = getByTestId('field-afectado');

    await fireEvent.changeText(input, '80');
    expect(input.props.value).toBe('80');
  });

  it('un toggle cambia de estado al tocarlo', async () => {
    const { getByTestId } = await render(<Harness field={booleanField} />);
    const toggle = getByTestId('field-confirma');

    expect(toggle.props.value).toBe(false);
    await fireEvent(toggle, 'valueChange', true);
    expect(getByTestId('field-confirma').props.value).toBe(true);
  });

  it('agregar una foto crea una miniatura', async () => {
    const { getByTestId, queryByTestId } = await render(<Harness field={imageField} />);

    expect(queryByTestId('field-fotos-photo-0')).toBeNull();
    await fireEvent.press(getByTestId('field-fotos-add'));
    expect(getByTestId('field-fotos-photo-0')).toBeTruthy();
  });

  it('la firma alterna entre pendiente y firmada', async () => {
    const { getByTestId, getByText } = await render(<Harness field={signatureField} />);

    expect(getByText('Tocar para firmar')).toBeTruthy();
    await fireEvent.press(getByTestId('field-firma'));
    expect(getByText(/Firmado/)).toBeTruthy();
  });
});
