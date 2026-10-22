// Configuração global dos testes. O JSDOM não tem matchMedia: o GSAP usa isso para
// respeitar prefers-reduced-motion, então simulamos aqui para os testes não quebrarem.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (consulta: string): MediaQueryList => {
    return {
      matches: false,
      media: consulta,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    } as MediaQueryList;
  };
}
