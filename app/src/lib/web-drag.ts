import { RefObject, useEffect } from 'react';
import { Platform, ScrollViewInstance } from 'react-native';

// No computador, a régua e a roda de data não se arrastam com o mouse (o navegador só arrasta com o dedo).
// Este gancho liga o arrastar com o mouse e, na régua horizontal, a rodinha do mouse.
// No celular não faz nada.
export function useWebDrag(
  ref: RefObject<ScrollViewInstance | null>,
  { horizontal, step, ready = true }: { horizontal: boolean; step: number; ready?: boolean },
) {
  useEffect(() => {
    if (Platform.OS !== 'web' || !ready) return;
    const node = (ref.current as unknown as { getScrollableNode?: () => HTMLElement } | null)?.getScrollableNode?.();
    if (!node) return;

    const pos = () => (horizontal ? node.scrollLeft : node.scrollTop);
    const setPos = (v: number) => {
      if (horizontal) node.scrollLeft = v;
      else node.scrollTop = v;
    };
    const snap = () => {
      const target = Math.round(pos() / step) * step;
      setPos(target);
    };

    let start: number | null = null;
    let origin = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    node.style.cursor = 'grab';
    // O encaixe do navegador (scroll-snap) só tem um ponto, no começo, e puxava a régua de volta ao mínimo.
    // Desliga e encaixa no passo mais próximo quando a rolagem para (mouse, rodinha ou dedo).
    node.style.scrollSnapType = 'none';
    const settle = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (start === null && Math.abs(pos() - Math.round(pos() / step) * step) > 0.5) snap();
      }, 120);
    };

    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      start = horizontal ? e.clientX : e.clientY;
      origin = pos();
      node.style.cursor = 'grabbing';
      node.setPointerCapture(e.pointerId);
      e.preventDefault();
    };
    const move = (e: PointerEvent) => {
      if (start === null) return;
      setPos(origin - ((horizontal ? e.clientX : e.clientY) - start));
    };
    const up = (e: PointerEvent) => {
      if (start === null) return;
      start = null;
      node.style.cursor = 'grab';
      node.releasePointerCapture?.(e.pointerId);
      snap();
    };
    // Rodinha comum (vertical) move a régua horizontal.
    const wheel = (e: WheelEvent) => {
      if (!horizontal || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      e.preventDefault();
      setPos(pos() + e.deltaY);
      settle();
    };

    node.addEventListener('pointerdown', down);
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', up);
    node.addEventListener('pointercancel', up);
    node.addEventListener('wheel', wheel, { passive: false });
    node.addEventListener('scroll', settle);
    return () => {
      clearTimeout(timer);
      node.removeEventListener('scroll', settle);
      node.removeEventListener('pointerdown', down);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', up);
      node.removeEventListener('pointercancel', up);
      node.removeEventListener('wheel', wheel);
    };
  }, [ref, horizontal, step, ready]);
}
