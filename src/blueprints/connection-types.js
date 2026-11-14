export const connectionTypes = {
  stairs: { name: 'Escada', w: 2, h: 2 },
  elevator: { name: 'Elevador', w: 2, h: 2 },
  freightLift: { name: 'Elevador industrial', w: 3, h: 3.2 },
  mineRockMouth: { name: 'Boca de mina', w: 10, h: 8, aperture: [0.3, 0.65, 0.7, 1] },
  mineIndustrialPortal: { name: 'Portal de mina', w: 10, h: 8, aperture: [0.25, 0.7, 0.75, 1] },
  mineRailPortal: { name: 'Entrada ferroviária', w: 8, h: 8, aperture: [0.25, 0.7, 0.75, 1] },
  mineOpenShaft: { name: 'Poço de mina', w: 8, h: 8, aperture: [0.2, 0.2, 0.8, 0.8] },
  mineHoistHead: { name: 'Içamento de mina', w: 10, h: 10, aperture: [0.24, 0.24, 0.76, 0.76] },
  mineIncline: { name: 'Rampa de mina', w: 8, h: 16, aperture: [0.22, 0.75, 0.78, 1] },
};

