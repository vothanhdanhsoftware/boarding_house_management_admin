declare module 'html2pdf' {
  const html2pdf: {
    set: (...args: unknown[]) => { from: (html: string) => { save: () => void } };
  };

  export default html2pdf;
}


