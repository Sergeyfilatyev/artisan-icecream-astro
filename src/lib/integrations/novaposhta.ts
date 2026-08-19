export async function searchNovaPoshtaCities(query: string, apiKey: string) {
  if (!apiKey || !query || query.trim().length < 2) return [];

  try {
    const res = await fetch('https://api.novaposhta.ua/v2.0/json/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey,
        modelName: 'Address',
        calledMethod: 'searchSettlements',
        methodProperties: {
          CityName: query.trim(),
          Limit: '10',
          Page: '1',
        },
      }),
    });

    const data: any = await res.json();
    if (data.success && data.data?.[0]?.Addresses) {
      return data.data[0].Addresses.map((item: any) => ({
        ref: item.DeliveryCity,
        present: item.Present,
        mainDescription: item.MainDescription,
        area: item.Area,
      }));
    }
    return [];
  } catch (e) {
    console.error('Nova Poshta cities error:', e);
    return [];
  }
}

export async function getNovaPoshtaWarehouses(cityRef: string, apiKey: string) {
  if (!apiKey || !cityRef) return [];

  try {
    const res = await fetch('https://api.novaposhta.ua/v2.0/json/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey,
        modelName: 'Address',
        calledMethod: 'getWarehouses',
        methodProperties: {
          CityRef: cityRef,
          Limit: '100',
          Page: '1',
        },
      }),
    });

    const data: any = await res.json();
    if (data.success && Array.isArray(data.data)) {
      return data.data.map((item: any) => ({
        ref: item.Ref,
        description: item.Description,
        number: item.Number,
        typeOfWarehouse: item.TypeOfWarehouse,
      }));
    }
    return [];
  } catch (e) {
    console.error('Nova Poshta warehouses error:', e);
    return [];
  }
}
