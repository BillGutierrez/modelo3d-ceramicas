import { create } from 'zustand';

const normalizar = (texto) => String(texto || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .trim()
  .toLocaleLowerCase('es');

export const esBillToledo = (material) => (
  material?.tipo === 'piso' && normalizar(material.nombre) === 'bill toledo'
);

export const useHuevoPascua = create((set, get) => ({
  clics: 0,
  visible: false,
  animacion: 0,
  registrarClic(material) {
    if (!esBillToledo(material)) {
      set({ clics: 0 });
      return;
    }

    const siguiente = get().clics + 1;
    if (siguiente === 7) {
      set((estado) => ({ clics: 0, visible: true, animacion: estado.animacion + 1 }));
      return;
    }
    set({ clics: siguiente });
  },
  reiniciarClics() {
    set({ clics: 0 });
  },
  ocultar() {
    set({ visible: false });
  },
}));
