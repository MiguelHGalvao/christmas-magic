// Todos os arquivos estão hospedados com o site, sem rede de terceiros.
export async function loadAssets() {
  const names=['hand','tree','star','night','desk'];
  const result=await Promise.all(names.map(async name=>{
    const img=new Image();
    img.decoding='async';
    const url=new URL('../assets/'+name+'.webp',import.meta.url);
    try {
      // decode() rejeita em caso de falha: cada cena conserva um fallback procedural.
      img.src=url.href;
      await img.decode();
      return [name,img];
    } catch {
      console.warn('Elemento visual indisponível: '+name);
      return [name,null];
    }
  }));
  return Object.fromEntries(result);
}
