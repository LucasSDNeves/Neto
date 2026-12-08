/Cores Disponíveis { Folder-Themes.css }

|Cor	                 |colorClass (Pilha na Maleta)	    |themeClass (Pasta 3D na Mesa)
|Bege / Kraft (Padrão)	 |"" (deixe vazio)	                |"" (deixe vazio ou omita)
|Preto / Grafite	     |"dark-folder"	                    |"theme-dark"
|Azul Petróleo	         |"color-blue"	                    |"theme-blue"
|Vermelho Vinho	         |"color-red"	                    |"theme-red"
|Ocre / Dourado	         |"color-ochre"	                    |"theme-ochre"

=============================================================================================================

/Js

{
    // --- IDENTIFICAÇÃO DA PASTA ---
    code: "005-EX",                  // Código curto (aparece na aba, na capa e gera o código de barras)
    name: "PROJETO_OMEGA",           // Título da pasta (também entra no cálculo do código de barras)
    year: "2026",                    // Ano exibido na aba lateral da capa e abaixo do barcode
    url: "https://seu-link.com",     // Link aberto ao clicar no código de barras dentro do bolso

    // --- APARÊNCIA E CORES ---
    colorClass: "color-red",         // Cor da pasta na PILHA da maleta (ver tabela na Seção 2)
    themeClass: "theme-red",         // Cor da pasta 3D na MESA (ver tabela na Seção 2)

    // --- TEXTO DO BOLSO INTERNO (LADO ESQUERDO) ---
    notes: "Texto de resumo ou observação confidencial que fica impresso dentro do bolso esquerdo.",

    // --- FOTO POLAROID DA CONTRACAPA (VERSO) ---
    polaroid: {
        image: "Img/SuaFoto.jpg",    // Caminho da imagem local ou URL externa
        caption: "FIG.05 // REGISTRO", // Legenda escrita abaixo da foto
        stamp: "APROVADO",           // Carimbo vermelho no canto da Polaroid
        clipColor: "#ff5252",        // Cor principal do arame do clipe da Polaroid
        clipInner: "#a83232",        // Cor da volta interna do clipe da Polaroid
        clipRotate: "-6deg",         // Inclinação do clipe (ex: "-6deg", "8deg")
        clipWidth: "22px",           // Largura do clipe
        clipHeight: "64px"           // Altura do clipe
    },

    // --- FOLHAS INTERNAS (PODE TER QUANTAS QUISER) ---
    pages: [
        {
            title: "01 // TÍTULO DA FOLHA",
            stamp: "ATIVO",          // Carimbo vermelho no canto inferior direito da folha
            text: "Conteúdo principal da frente desta folha de papel.",
            backNote: "// Anotação manuscrita/rabisco que aparece no verso desta folha ao virar."
        },
        {
            title: "02 // SEGUNDA FOLHA",
            stamp: "CONCLUÍDO",
            text: "Texto da segunda folha.",
            backNote: "// Rascunho do verso da segunda folha."
        }
    ]
}
=============================================================================================================

/clipsColors { ArchivesData }
export const clipColors = [
    { outer: '#b8893b', inner: '#e2b866' }, // Dourado
    { outer: '#2b7a78', inner: '#3aafa9' }, // Verde Água
    { outer: '#a83232', inner: '#d9534f' }, // Vermelho
    { outer: '#3b5998', inner: '#6d84b4' }, // Azul
    { outer: '#7b4397', inner: '#a463bf' }, // Roxo
    { outer: '#c96226', inner: '#eb894b' }, // Laranja
    // Adicione novas opções aqui seguindo o mesmo formato:
    { outer: '#00b894', inner: '#00ffcc' }  // Verde Neon
];

=============================================================================================================

/Folder-Themes.css

/* =========================================================
   TEMA ROXO (Exemplo para colorClass: "color-purple" e themeClass: "theme-purple")
   ========================================================= */

/* --- ETAPA A: APARÊNCIA DENTRO DA MALETA (PILHA) --- */

/* 1. Corpo retangular da pasta na pilha */
.archive-folder-item.color-purple {
    /* Degradê de cima para baixo: simula luz batendo no topo e sombra no fundo da maleta */
    background: linear-gradient(180deg, #5e358c 0%, #371d54 100%);
    /* Linha fina de contorno da pasta (use o Tom 1) */
    border-color: #7e4eb5 !important;
}

/* 2. Orelha/aba superior com o código e nome da pasta */
.archive-folder-item.color-purple .folder-tab {
    /* Degradê levemente mais claro que o corpo para destacar a aba */
    background: linear-gradient(180deg, #6d40a1 0%, #4b2873 100%);
    border-color: #7e4eb5 !important;
    /* Cor da letra escrita na aba (branco para fundos escuros, preto para fundos claros) */
    color: #f3e8ff;
}


/* --- ETAPA B: APARÊNCIA NA MESA 3D (QUANDO PUXADA) --- */

/* 3. Capa da frente + Aba vertical da borda direita */
.folder-3d-container.theme-purple .folder-front-face,
.folder-3d-container.theme-purple .folder-cover-tab {
    background-color: #4b2873;        /* Tom 2 (Principal) */
    border-color: #7e4eb5 !important; /* Tom 1 (Borda) */
    color: #ffffff;                   /* Cor dos textos da capa e da aba */
}

/* 4. Caixa tracejada no centro da capa */
.folder-3d-container.theme-purple .folder-cover-content {
    color: #ffffff;                                      /* Cor do título central */
    border-color: rgba(255, 255, 255, 0.35) !important;  /* Linha pontilhada semi-transparente */
}

/* 5. Lado de dentro da capa (lado esquerdo quando a pasta abre) */
.folder-3d-container.theme-purple .folder-back-inner-face {
    background-color: #3d205e;        /* Tom 3 (Médio Escuro - sombra interna) */
    border-color: #7e4eb5 !important; /* Tom 1 (Borda) */
}

/* 6. Bolso interno (metade inferior esquerda, onde fica o código de barras) */
.folder-3d-container.theme-purple .inner-pocket {
    background-color: #2d1647;        /* Tom 4 (Bem Escuro - profundidade do bolso) */
    border-color: #7e4eb5 !important; /* Linha superior do bolso */
    color: #ead6ff;                   /* Pinta o texto das notas E as barras do código de barras */
}

/* 7. Base direita (onde ficam as folhas) + Contracapa (onde fica a Polaroid) */
.folder-3d-container.theme-purple .folder-right-base,
.folder-3d-container.theme-purple .folder-outer-back {
    background-color: #341b52;        /* Tom 3 (Médio Escuro) */
    border-color: #7e4eb5 !important; /* Tom 1 (Borda) */
}

/* 8. Texto "FOLHA 1 / 3" na barra inferior direita */
.folder-3d-container.theme-purple .sheet-counter {
    color: #dfc2ff;                   /* Precisa contrastar bem com o fundo da base direita */
}

/* 9. Marca d'água gigante "LSDN" no canto superior direito da base */
.folder-3d-container.theme-purple .folder-base-brand {
    /* Use rgba(255,255,255, 0.22) em pastas escuras, ou rgba(0,0,0, 0.22) em pastas claras */
    color: rgba(255, 255, 255, 0.22);
    border-right-color: rgba(255, 255, 255, 0.18) !important;
}
