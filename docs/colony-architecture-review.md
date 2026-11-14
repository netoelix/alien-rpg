# Colônias: bairros e serviços

## Direção visual

Vista estritamente superior, verde Blueprint, volumes industriais com quinas chanfradas,
paredes e platibandas espessas. Detalhes descrevem peças: juntas, nervuras, claraboias,
grelhas, antecâmaras, docas e marquises. Não usar uma textura de linhas aleatórias para
simular complexidade. Preservar superfícies técnicas livres para acessórios independentes.

Referências consultadas:

- [Jackson’s Star, Col Price](https://coldesign.artstation.com/projects/lGxA5J): direção de
  colônia mineira e parque de trailers; crédito do trailer arqueado a Josh Viers.
- [Variações de trailers, Col Price](https://coldesign.artstation.com/projects/V229BN).
- [Apresentação de produção de Alien: Romulus](https://awards.britishfilmdesigners.com/wp-content/uploads/2024/11/Alien-Romulus-PRESENTATION-2024-compressed-b795ad0445bd8ddf5cf2b003acd1fc54.pdf),
  páginas 7 e 10: alojamentos, arte conceitual e cenários construídos.
- [Dead Hills, Axel Martin](https://axel2048.artstation.com/projects/GeEd6W): arquitetura
  industrial, delegacia e espaços de controle de Aliens: Dark Descent.

Os desenhos são interpretações para planta baixa, não reconstruções canônicas.
Bar, bordel e comércio usam essa linguagem arquitetônica; a função exata de todo prédio
não pode ser garantida apenas pela cobertura. Marquises, anexos, entradas e agrupamento
de alas ajudam a leitura sem escrever nomes nos desenhos.

## 14 variantes novas

| Família | Estruturas | Diferenciação |
| --- | --- | --- |
| Moradia operária | Trailer arqueado, trailer com anexo, alojamento geminado | Corpo nervurado, suportes, anexos e conexões |
| Moradia coletiva | Vila de quatro módulos, pátio comunitário, bloco de galerias | Repetição de unidades, pátio aberto, circulação periférica |
| Lazer e alimentação | Bar de esquina, cantina, bordel com pátio, clube noturno | Marquises, cozinha técnica, alas de suítes, salão chanfrado |
| Serviços e comércio | Administração em T, delegacia, empório, centro comercial | Entrada cívica, custódia e garagem, depósito, seis lojas com galeria |

## Revisão seguinte: coberturas opcionais e comércio modular

- Removidas claraboias, grelhas e exaustores fixos dos 13 prédios da família de bairros.
  Os detalhes estruturais, platibandas e painéis de manutenção continuam nos desenhos.
- Quatro acessórios novos: claraboia retangular, claraboia circular, grelha e exaustor.
  Somam-se aos painéis solares, parabólica e condensador já independentes.
- Galeria comercial única substituída por loja simples, dupla e de esquina, mais
  marquises reta, em L, em T e terminal arredondado. Sem escadas ou piso embutidos.
  Faixa da marquise: 3 m. Alinhamento por coordenadas/rotação; não foi criado novo snap.
- Seis silhuetas novas: residência em L, alojamento radial, bar circular, entreposto
  triangular, pensão/bordel em arco e clínica em T.
- Retirados do código e catálogo: colonySmallResidence, colonyDenseResidence,
  colonyHabitat e colonyShoppingArcade. O usuário confirmou não possuir mapas de colônia
  e autorizou retirar modelos antigos redundantes. Não há migração desses IDs nesta etapa.
- Plataforma de pouso preservada integralmente. Estruturas industriais especializadas
  mantidas; suas máquinas e coberturas de cultivo fazem parte de sua função.
- Fazendas modulares permanecem fora deste bloco.

## Conferência

### Fechamento da revisão de prédios antigos — 13/11/2026

Revisados 15 modelos: laboratório, administração, posto médico, hospital, segurança,
armazém refrigerado, tratamento de água, subestação, garagem, comunicações, hangar,
usina de processamento, mercado, silos e posto de controle. Os identificadores e as
medidas dessas peças foram conservados; as silhuetas e os detalhes foram redesenhados.

Retirados `colonyReactor`, `colonyWarehouse` e `colonyAtmosphere`, substituídos na biblioteca
pelos modelos de contenção, armazém nervurado e processador radial já aprovados.
Não foram criados aliases nem migração: o usuário confirmou não ter mapas de colônia.

Os 21 modelos anteriores foram classificados: 15 revisados, 3 retirados e 3 preservados
integralmente (plataforma de pouso, fazenda hidropônica e conjunto de estufas).
A igualdade dos dados dos três preservados foi conferida contra a cópia anterior.
Os dois cultivos aguardam o próximo bloco, com pesquisa online; não estão sendo tratados
como desenho definitivo. Nenhum trabalho de terreno/vegetação começou.

Comparação antes/depois: `/.test-tmp/colony-infrastructure-review.html`.
O comando octogonal também recebeu cobertura sem grelhas fixas. Nomes dos seis estudos
iniciais deixam de usar o sufixo “estudo”.

Pranchas renderizadas conferidas e cinco testes direcionados aprovados (catálogo,
persistência, módulos e modos). Publicação adiada até terminar a sequência aprovada.

Prévia local: `/.test-tmp/colony-neighborhood-review.html`.
Pranchas renderizadas usam o componente real `ColonyFurniture` e a proporção física
de cada asset. O teste de assentamentos cobre o catálogo anterior, os estudos,
os acessórios e as novas variantes em salvamento e reutilização como módulo.

## Fazendas e hidroponia modular — 13/11/2026

12 peças em `colony-agriculture.js`: cultivo, viveiro, cabeceira, transição de 12 para 4 m, galeria reta, L, T, cruzamento, eclusa sanitária, nutrientes, biorreator circular e triagem. Encaixe manual pelas bordas; repetir cultivo/viveiro antes da cabeceira ou do adaptador. As galerias usam seção de 4 m. Os conjuntos agrícolas anteriores permanecem disponíveis como alternativas prontas.

Referências funcionais: NASA, Prototype Lunar Greenhouse (https://www.nasa.gov/science-research/lunar-martian-greenhouses-designed-to-mimic-those-on-earth/); University of Arizona, Lunar Vegetable Garden (https://news.engineering.arizona.edu/news/ua-engineers-build-lunar-vegetable-garden); DLR, mixing system for future greenhouses (https://www.dlr.de/en/latest/news/2021/04/20211008_mixing-system-prototype-for-future-greenhouses-on-the-moon). A tradução para arquitetura retrofuturista é uma interpretação artística, não uma reprodução técnica.

Verificação: catálogo/SVG, modos e roundtrip de projeto/módulo (5 testes), build de produção e inspeção dos renders. Prévia local: /.test-tmp/colony-agriculture-review.html. Publicação permanece para o final; terrenos e vegetação aguardam referências do usuário.

## Pecuária e avicultura — 13/11/2026
23 peças em colony-livestock.js, na categoria Cultivo e serviços essenciais do modo Colônia. Galpões prolongáveis de 12 m; cabeceira com acesso de 4 m; curral, manejo, baias, ordenha, alimentação, ninhos, cercado telado, incubação, coleta de ovos e apoio técnico independentes. Encaixes manuais. Coberturas opacas; equipamentos abertos disponíveis separadamente. Cerca reta com espessura de 0,25 m para respeitar o limite do formato de projeto.
Verificação: quatro pranchas renderizadas pelo componente real, testes de catálogo, modo, projeto e módulos (5 aprovados). Prévia: /.test-tmp/colony-livestock-review.html. Sem publicação; terrenos e vegetação continuam aguardando referências.

### Animais individuais
Bovino vivo (1,2 × 2,6 m) e galinha viva (0,4 × 0,65 m), em vista dorsal, adicionados ao conjunto pecuário. Silhuetas individuais com patas parcialmente ocultas pelo corpo, cauda, orelhas/chifres, plumagem e crista. Revisão dos SVGs reais, 5 testes aprovados e build concluída. Prévia: /.test-tmp/colony-animals-review.html. Sem publicação.

## Natureza — 14/11/2026
Solos procedurais cancelados e retirados do roadmap. Leitura de projetos experimentais converte os acabamentos retirados em piso liso, mantendo os limites da área.
16 peças individuais em nature-assets.js: oito rochas com faces/estratos distintos; tufo seco, samambaia, roseta e árvore seca; flora alienígena espiral, leque, bulbos pétreos e corola tubular. Categoria Jardim e vegetação, disponível nos dois modos. Referências de pesquisa: Jamie Martin (https://jamiefmartin.artstation.com/projects/eJyymY), Brencis Baronia (https://brencisbaronia.artstation.com/projects/8lENqR), Lithops/Kew (https://powo.science.kew.org/taxon/16237-1). Desenhos originais em vista superior, sem textura de solo e sem cópia das referências.
Prévia /.test-tmp/nature-review.html. Revisão visual das três pranchas, testes de catálogo e pisos aprovados; build local. Sem publicação.

