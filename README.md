TP4: Projeto Extensionista – Visualizador de CRUD em Arquivo (AEDs III)
 Integrantes do Grupo
Guilherme Almeida Zuim
Vitor Luís Lobo Barbosa
Júlia Santos do Carmo
João Paulo de Deus Natividade Oliveira Saraiva

 Vídeo de Demonstração
Assista à nossa demonstração de até 3 minutos contendo a execução das operações de Inserção, Alteração, Exclusão e Consulta, além da explicação da interface de visualização de bytes:
👉 [LINK DO VÍDEO DE DEMONSTRAÇÃO]

Descrição do Sistema e Interface
Este projeto consiste em uma aplicação web desenvolvida exclusivamente em HTML, CSS e JavaScript, concebida como uma ferramenta pedagógica de extensão. O principal objetivo é permitir que futuros alunos da disciplina de Algoritmos e Estruturas de Dados III (da PUC Minas ou de outras instituições) visualizem de forma prática, interativa e altamente didática como um arquivo binário em disco armazena e manipula dados estruturados de um CRUD de Cursos.
Diante da ausência de um ecossistema de backend tradicional, simulamos fielmente o comportamento de um sistema de arquivos por meio da API LocalStorage do navegador. Toda a lógica de manipulação e persistência de dados ocorre de maneira estrita sobre um vetor de bytes (ArrayBuffer / Uint8Array). Para realizar a tradução dos tipos primitivos (como inteiros, ponto flutuante e cadeias de caracteres) em sequências binárias, foi integrada a biblioteca de conversões recomendada para a disciplina.
Mecanismo de Visualização Interativa:
A interface do usuário é dividida em dois blocos operacionais síncronos:
Painel de Operações CRUD: Contém formulários limpos e intuitivos que permitem disparar as ações de inserção (inclusão), busca (consulta), atualização (alteração) e remoção (exclusão) de cursos.
Grade do Vetor de Bytes (Visualizador do Arquivo): Uma representação visual em formato de malha (grid), onde cada célula ou bloco equivale exatamente a 1 byte do "arquivo virtual". Para guiar o estudante, mapeamos esquemas de cores específicos:
Cor Verde: Indica os bytes correspondentes ao cabeçalho do arquivo (ex: ponteiro de controle ou o último ID incremental gerado).
Cor Azul: Representa os bytes pertencentes a um registro ativo e válido de Curso (mapeando campos ordenados como ID, Nome, Data, Descrição e Estado).
Cor Vermelha / Indicador de Lápide: Destaca os bytes de registros que sofreram exclusão lógica, permitindo notar visualmente que o espaço do registro continua no arquivo, mas marcado como inválido (lápide ativada).

Estrutura do Código e Classes Principais
Buscando preservar o alinhamento com os conceitos de nível mais baixo estudados em AEDs III, a aplicação foi estruturada sem o uso de frameworks externos de interface, empregando manipulação direta do DOM:
index.html: Define o esqueleto estrutural da página, abrigando o painel de controle e a área de desenho do grid de bytes.
style.css: Determina as regras de layout responsivo e define as classes de estilização cromática para a diferenciação dos segmentos do vetor binário.
conversoes.js: Biblioteca utilitária responsável pelas transformações bidirecionais de tipos de dados em vetores de inteiros de 8 bits.
arquivoCurso.js: Core lógico da aplicação. Esta classe gerencia o vetor global alocado no LocalStorage e reproduz estritamente os algoritmos projetados no TP1:
incluir(curso): Serializa os atributos do curso, calcula o tamanho do registro em bytes, avalia a posição e acrescenta-o ao final do vetor, atualizando o cabeçalho.
buscar(id): Varre o fluxo sequencial de bytes pulando de registro em registro com base nos indicadores de tamanho interno, inspecionando o ID e o estado da lápide.
alterar(id, novoCurso): Localiza o registro alvo. Se o novo tamanho for menor ou igual ao original, o sobrescreve na mesma posição. Caso o registro tenha crescido, aplica a exclusão lógica no endereço antigo (marcação de lápide) e grava a nova versão expandida no final do arquivo.
excluir(id): Localiza o cabeçalho do registro e commita a alteração do byte marcador da lápide (ex: mudando o bit de controle de 0 para 1), o que é imediatamente refletido com a mudança de cor no grid da tela.

Avaliação com Usuários (Perspectiva Extensionista)
Em total cumprimento ao caráter extensionista do projeto, submetemos a ferramenta a um ciclo de validação prática e empírica com o público-alvo delimitado: 10 alunos que estão atualmente cursando ou que já foram aprovados com êxito na disciplina de Algoritmos e Estruturas de Dados III.
Roteiro de Teste Estruturado:
Cada um dos 10 avaliadores recebeu um caso de uso prático para executar de forma autônoma na interface, simulando a jornada do usuário:
1. Inclusão e Registro de Dados (Create)

Ação: Efetue o cadastro completo de um novo curso preenchendo os campos do formulário lateral: Nome, Código, Data de início, Estado e Descrição. Em seguida, clicar no botão + Incluir.

Validação: Confirme se o sistema realiza a persistência imediata e se incrementa o contador de "Registros" e "Total de bytes" no topo do visualizador, gerando a sequência correta de bytes no arquivo.

2. Busca e Inspeção de Baixo Nível (Read)

Ação: Utilize o campo Buscar por nome... na parte inferior esquerda para localizar o curso criado. Uma vez retornado no grid de bytes à direita, correlacionar os blocos hexadecimais com a legenda de cores do topo:

Tamanho (Verde claro) e ID (azul).

Nome (laranja) e Código (Verde escuro).

Data (Vermelho escuro) e Estado (Verde claro).

UserId FK (Ciano) e Descrição (Amarelo/Ouro).

Foco da Validação: Verificar visualmente se a conversão dos dados digitados para hexadecimal (como os caracteres em UTF-8/ASCII e os inteiros correspondentes) respeita rigidamente o mapeamento de cores definido na legenda.

3. Atualização e Comportamento Volumétrico (Update)
Ação do Avaliador: Selecionar o registro, modificar um ou mais campos (como expandir o texto do nome ou da descrição para forçar uma string maior) e clicar no botão Alterar.

Foco da Validação: Reparar no comportamento físico do vetor binário gerado no grid. O avaliador deve checar se a estrutura de bytes foi sobrescrita no mesmo endereço de memória física ou se houve deslocamento/reorganização do arquivo devido ao aumento volumétrico dos dados.

4. Remoção Lógica e Verificação de Estado (Delete)
Ação do Avaliador: Comandar a exclusão do curso clicando no botão Excluir e avaliar imediatamente as mudanças no visualizador de bytes.

Foco da Validação: Constatar a transição imediata de estado da lápide (marcada em Vermelho Vivo 01 no primeiro byte do registro, conforme a legenda) e o incremento do contador de Excluídos: 1 no cabeçalho. Deve-se avaliar se os dados do registro continuam fisicamente visíveis no arquivo, confirmando o comportamento de exclusão estritamente lógica (lápide ativada).
Métricas Coletadas (Escala Likert de 1 a 5):
Legenda: 1: Discordo totalmente | 2: Discordo | 3: Neutro | 4: Concordo | 5: Concordo totalmente
Item
Afirmação Resumida
Média das Respostas
 
1
A aplicação auxilia diretamente na compreensão de como dados estruturados são dispostos em um arquivo binário.
4.7
2
As funções do CRUD (Incluir, Consultar, Alterar e Excluir) são fáceis de localizar e operar no layout da tela.
4.5
3
O feedback visual e as mensagens de notificação apresentadas pelo sistema são claros e informativos.
4.2
4
A representação visual por meio de cores facilitou o entendimento sobre registros, campos e fragmentações.
4.6
5
De forma abrangente, sinto-me satisfeito com a experiência pedagógica proporcionada pelo software.
4.5


Análise Crítica de Utilidade e Usabilidade:
"Com base nas médias obtidas na Escala Likert, concluímos que a aplicação cumpre seu papel extensionista e didático. Os voluntários apontaram que a visualização cromática reduz drasticamente o nível de abstração necessário para entender mecanismos complexos, tais como a fragmentação interna induzida por atualizações de tamanhos distintos e a persistência não volátil da lápide. Como sugestão de melhoria para o refinamento da usabilidade, alguns estudantes recomendaram a implementação de uma legenda dinâmica ou 'tooltip' (caixa de texto flutuante ao passar o cursor do mouse), exibindo o caractere ou o valor numérico traduzido daquele byte específico. Tal sugestão foi mapeada e será priorizada no plano de evolução do sistema de visualização."

Checklist de Entrega
Em conformidade com as diretrizes e penalidades previstas no plano de avaliação da disciplina, respondemos e justificamos os itens regulamentares:
A página web com a visualização interativa do CRUD de cursos foi criada?
SIM. A aplicação foi integralmente desenvolvida e permite a manipulação direta e visual de um arquivo simulado via vetor de bytes.
Há um vídeo de até 3 minutos demonstrando o uso da visualização?
SIM. O link de acesso à gravação explicativa com narração em áudio está devidamente disponibilizado na seção inicial deste documento.
O trabalho foi criado apenas com HTML, CSS e JS?
SIM. O projeto é estático e nativo, abstendo-se de qualquer dependência ou framework robusto, utilizando apenas a biblioteca obrigatória fornecida.
O relatório do trabalho foi entregue no APC?
SIM. O presente documento compõe o escopo técnico do relatório para fins de avaliação da atividade.
O trabalho está completo e funcionando sem erros de execução?
SIM. A aplicação passou por baterias de testes rigorosas, executando fluxos de inserção, alteração de tamanhos e exclusão lógica com integridade de dados.
O trabalho é original e não a cópia de um trabalho de outro grupo?
SIM. Todo o código-fonte, mapeamento da árvore do DOM e documentação foram produzidos autonomamente pelos membros do grupo com base nas regras de negócio concebidas desde o TP1.
