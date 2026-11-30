const aCentavos = (valor) => {
  const texto = String(valor).trim();
  if (!/^\d+(\.\d{1,2})?$/.test(texto)) {
    throw new Error("El valor decimal no tiene un formato válido.");
  }
  const [entero, decimal = ""] = texto.split(".");
  return (BigInt(entero) * 100n) + BigInt(decimal.padEnd(2, "0"));
};

export const formatearCentavos = (valor) =>
  `${valor / 100n}.${String(valor % 100n).padStart(2, '0')}`;

export const calcularPrecioTotal = (kilos, precioKilo) => {
  const kilosCentavos = aCentavos(kilos);
  const precioCentavos = aCentavos(precioKilo);
  const totalCentavos = ((kilosCentavos * precioCentavos) + 50n) / 100n;

  if (totalCentavos > 999999999999n) {
    throw new Error("El precio total excede la capacidad del campo de la base de datos.");
  }

  return formatearCentavos(totalCentavos);
};
