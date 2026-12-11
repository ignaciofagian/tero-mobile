import React from 'react';
import { Pressable, Text } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { QueueProvider, useQueue, uuid } from '../../src/state/queue';

const sampleDraft = {
  taskId: null,
  formId: 'form-monitoreo',
  title: 'Lote 14',
  answers: { afectado: '25' },
  latitude: -33.4,
  longitude: -57.9,
  photos: 2,
};

/** Consumidor mínimo para ejercitar el contexto desde la UI. */
function Consumer() {
  const { drafts, pendingCount, enqueue, syncAll } = useQueue();
  return (
    <>
      <Text testID="count">{pendingCount}</Text>
      <Text testID="status">{drafts[0]?.status ?? ''}</Text>
      <Text testID="clientId">{drafts[0]?.clientId ?? ''}</Text>
      <Pressable testID="add" onPress={() => enqueue(sampleDraft)}>
        <Text>add</Text>
      </Pressable>
      <Pressable testID="sync" onPress={() => syncAll()}>
        <Text>sync</Text>
      </Pressable>
    </>
  );
}

function setup() {
  return render(
    <QueueProvider>
      <Consumer />
    </QueueProvider>,
  );
}

describe('cola de sincronización', () => {
  it('encola relevamientos y cuenta los pendientes', async () => {
    const { getByTestId } = await setup();
    expect(getByTestId('count')).toHaveTextContent('0');

    await fireEvent.press(getByTestId('add'));
    expect(getByTestId('count')).toHaveTextContent('1');
    expect(getByTestId('status')).toHaveTextContent('queued');
    // clientId (idempotencia) es un uuid v4.
    expect(getByTestId('clientId')).toHaveTextContent(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it('syncAll marca todo como sincronizado y deja los pendientes en cero', async () => {
    const { getByTestId } = await setup();
    await fireEvent.press(getByTestId('add'));
    await fireEvent.press(getByTestId('add'));
    expect(getByTestId('count')).toHaveTextContent('2');

    await fireEvent.press(getByTestId('sync'));
    expect(getByTestId('count')).toHaveTextContent('0');
    expect(getByTestId('status')).toHaveTextContent('synced');
  });

  it('uuid() genera identificadores únicos', () => {
    expect(uuid()).not.toBe(uuid());
  });
});
