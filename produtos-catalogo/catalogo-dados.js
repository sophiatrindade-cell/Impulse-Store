
/*
  IMPULSE STORE — BASE DE PRODUTOS

  Arquivo compartilhado entre catálogo e detalhes.
  Fotos ficam na pasta ../imagens/.

  Os preços são demonstrativos.
  Os tamanhos são sugestões para o protótipo.
*/

const PRODUTOS_IMPULSE = [
  // NIKE
  {marca:"Nike",nome:"Nike Air Max 97",preco:999.90,foto:"airmax97.jpg",pagina:"../nike/feminino.html"},
  {marca:"Nike",nome:"Nike Air Force 1",preco:799.90,foto:"airforce1.jpg",pagina:"../nike/feminino.html"},
  {marca:"Nike",nome:"Nike Air Max 95",preco:1099.90,foto:"airmax95.jpg",pagina:"../nike/masculino.html"},
  {marca:"Nike",nome:"Nike Shox",preco:1199.90,foto:"shox.jpg",pagina:"../nike/masculino.html"},
  {marca:"Nike",nome:"Legging Nike",preco:249.90,foto:"nike-legging.jpg",pagina:"../nike/feminino.html"},
  {marca:"Nike",nome:"Top Nike",preco:199.90,foto:"nike-top.jpg",pagina:"../nike/feminino.html"},
  {marca:"Nike",nome:"Camiseta Nike",preco:179.90,foto:"nike-camiseta.jpg",pagina:"../nike/masculino.html"},
  {marca:"Nike",nome:"Short Nike",preco:219.90,foto:"nike-short.jpg",pagina:"../nike/masculino.html"},
  {marca:"Nike",nome:"Tênis Nike KD17 Infantil",preco:599.90,foto:"tenis-kd17.jpg",pagina:"../nike/infantil.html"},
  {marca:"Nike",nome:"Conjunto Nike Infantil",preco:349.90,foto:"nike-conjunto-infantil.jpg",pagina:"../nike/infantil.html"},
  {marca:"Nike",nome:"Camiseta Nike Infantil",preco:149.90,foto:"nike-camiseta-infantil.jpg",pagina:"../nike/infantil.html"},
  {marca:"Nike",nome:"Mochila Nike Infantil",preco:199.90,foto:"nike-mochila-infantil.jpg",pagina:"../nike/infantil.html"},

  // ADIDAS
  {marca:"Adidas",nome:"Adidas Samba OG",preco:699.90,foto:"adidas-samba.jpg",pagina:"../adidas/feminino.html"},
  {marca:"Adidas",nome:"Adidas Gazelle",preco:649.90,foto:"adidas-gazelle.jpg",pagina:"../adidas/feminino.html"},
  {marca:"Adidas",nome:"Legging Adidas Essentials",preco:229.90,foto:"adidas-legging.jpg",pagina:"../adidas/feminino.html"},
  {marca:"Adidas",nome:"Top Adidas Training",preco:189.90,foto:"adidas-top.jpg",pagina:"../adidas/feminino.html"},
  {marca:"Adidas",nome:"Adidas Superstar",preco:599.90,foto:"adidas-superstar.jpg",pagina:"../adidas/masculino.html"},
  {marca:"Adidas",nome:"Adidas Ultraboost",preco:999.90,foto:"adidas-ultraboost.jpg",pagina:"../adidas/masculino.html"},
  {marca:"Adidas",nome:"Camiseta Adidas Essentials",preco:169.90,foto:"adidas-camiseta.jpg",pagina:"../adidas/masculino.html"},
  {marca:"Adidas",nome:"Short Adidas Training",preco:199.90,foto:"adidas-short.jpg",pagina:"../adidas/masculino.html"},
  {marca:"Adidas",nome:"Tênis Adidas Infantil",preco:349.90,foto:"adidas-tenis-infantil.jpg",pagina:"../adidas/infantil.html"},
  {marca:"Adidas",nome:"Conjunto Adidas Infantil",preco:299.90,foto:"adidas-conjunto-infantil.jpg",pagina:"../adidas/infantil.html"},
  {marca:"Adidas",nome:"Camiseta Adidas Infantil",preco:129.90,foto:"adidas-camiseta-infantil.jpg",pagina:"../adidas/infantil.html"},
  {marca:"Adidas",nome:"Mochila Adidas Infantil",preco:179.90,foto:"adidas-mochila-infantil.jpg",pagina:"../adidas/infantil.html"},

  // ALO YOGA
  {marca:"Alo Yoga",nome:"Legging Alo Yoga",preco:549.90,foto:"alo-legging.jpg",pagina:"../alo/feminino.html"},
  {marca:"Alo Yoga",nome:"Top Alo Yoga",preco:389.90,foto:"alo-top.jpg",pagina:"../alo/feminino.html"},
  {marca:"Alo Yoga",nome:"Jaqueta Alo Yoga",preco:799.90,foto:"alo-jaqueta.jpg",pagina:"../alo/feminino.html"},
  {marca:"Alo Yoga",nome:"Saia Alo Yoga",preco:449.90,foto:"alo-saia.jpg",pagina:"../alo/feminino.html"},
  {marca:"Alo Yoga",nome:"Tênis Alo Yoga",preco:999.90,foto:"alo-tenis.jpg",pagina:"../alo/masculino.html"},
  {marca:"Alo Yoga",nome:"Camiseta Alo Yoga",preco:329.90,foto:"alo-camiseta.jpg",pagina:"../alo/masculino.html"},
  {marca:"Alo Yoga",nome:"Camiseta Raglan Alo Yoga",preco:379.90,foto:"alo-camiseta-raglan.jpg",pagina:"../alo/masculino.html"},
  {marca:"Alo Yoga",nome:"Regata Alo Yoga",preco:299.90,foto:"alo-regata.jpg",pagina:"../alo/masculino.html"},
  {marca:"Alo Yoga",nome:"Manga Longa Alo Yoga",preco:429.90,foto:"alo-manga-longa.jpg",pagina:"../alo/masculino.html"},
  {marca:"Alo Yoga",nome:"Short Alo Yoga",preco:399.90,foto:"alo-short.jpg",pagina:"../alo/masculino.html"},
  {marca:"Alo Yoga",nome:"Boné Alo Yoga",preco:279.90,foto:"alo-bone.jpg",pagina:"../alo/acessorios.html"},
  {marca:"Alo Yoga",nome:"Tapete de Yoga Alo",preco:699.90,foto:"alo-tapete.jpg",pagina:"../alo/acessorios.html"}
];

// Gera IDs estáveis para usar nos links e no carrinho.
PRODUTOS_IMPULSE.forEach((produto, indice) => {
  produto.id = `impulse-${String(indice + 1).padStart(3, "0")}`;

  const nome = produto.nome.toLowerCase();

  if (nome.includes("tênis") ||
      nome.includes("air max") ||
      nome.includes("air force") ||
      nome.includes("shox") ||
      nome.includes("samba") ||
      nome.includes("gazelle") ||
      nome.includes("superstar") ||
      nome.includes("ultraboost")) {
    produto.categoria = "Calçados";
    produto.tamanhos = nome.includes("infantil")
      ? ["28","29","30","31","32","33","34"]
      : ["35","36","37","38","39","40","41","42","43"];
  } else if (nome.includes("mochila") ||
             nome.includes("boné") ||
             nome.includes("tapete")) {
    produto.categoria = "Acessórios";
    produto.tamanhos = ["Único"];
  } else {
    produto.categoria = "Roupas";
    produto.tamanhos = nome.includes("infantil")
      ? ["4","6","8","10","12","14"]
      : ["PP","P","M","G","GG"];
  }

  produto.descricao =
    `${produto.nome} da ${produto.marca}. Uma opção para compor ` +
    `looks esportivos e casuais com o estilo da Impulse Store. ` +
    `Produto apresentado para fins demonstrativos.`;
});

function formatarMoedaImpulse(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}
