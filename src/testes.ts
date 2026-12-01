import { AtendimentoController } from './controller/AtendimentoController';
import { AtendimentoView } from './view/AtendimentoView';

const controller = new AtendimentoController();
const view = new AtendimentoView();

function verificar(descricao: string, condicao: boolean): void {
    view.exibirMensagem(`${condicao ? '✅ PASSOU:' : '❌ FALHOU:'} ${descricao}`);
}

view.exibirMensagem('=== 🧪 INICIANDO TESTES DE ERROS FORÇADOS ===\n');

// 1. Estado inicial nulo e chamadas antes de cadastrar qualquer objeto
verificar(
    'Atributos iniciais começam como null',
    controller.obterCliente() === null &&
    controller.obterAnimal() === null &&
    controller.obterVeterinario() === null &&
    controller.obterServico() === null &&
    controller.obterAtendimento() === null
);

verificar(
    'Operações sem atendimento ativo retornam false (operador ?? false)',
    !controller.registrarPagamento('PIX', 150, '2026-12-01') &&
    !controller.finalizarAtendimento() &&
    !controller.cancelarAtendimento() &&
    !controller.alterarObservacoes('Teste sem atendimento')
);

// 2. Forçar erros em cadastrarAnimal()
verificar(
    'Recusar cadastro de animal sem cliente cadastrado',
    controller.cadastrarAnimal(1, 'Rex', 'Cachorro', 'SRD', 3, 12) === null
);

controller.cadastrarCliente(1, 'Carlos Silva', '111.222.333-44', '(51) 99999-0000', 'carlos@email.com');

verificar(
    'Recusar animal com idade negativa (-2)',
    controller.cadastrarAnimal(1, 'Rex', 'Cachorro', 'SRD', -2, 12) === null
);

verificar(
    'Recusar animal com idade inválida (NaN)',
    controller.cadastrarAnimal(1, 'Rex', 'Cachorro', 'SRD', NaN, 12) === null
);

verificar(
    'Recusar animal com peso zero ou negativo (0 e -5)',
    controller.cadastrarAnimal(1, 'Rex', 'Cachorro', 'SRD', 3, 0) === null &&
    controller.cadastrarAnimal(1, 'Rex', 'Cachorro', 'SRD', 3, -5) === null
);

// Cadastra um animal válido e depois troca o cliente para testar a limpeza do animal
controller.cadastrarAnimal(1, 'Rex', 'Cachorro', 'SRD', 3, 12);
controller.cadastrarCliente(2, 'Ana Costa', '555.666.777-88', '(51) 98888-0000', 'ana@email.com');

verificar(
    'Cadastrar novo cliente limpa o animal do cliente anterior (animal === null)',
    controller.obterAnimal() === null
);

// 3. Forçar erros em cadastrarServico()
verificar(
    'Recusar serviço com descrição vazia',
    controller.cadastrarServico(1, '   ', 100, 30) === null
);

verificar(
    'Recusar serviço com valor zero ou negativo',
    controller.cadastrarServico(1, 'Banho', 0, 30) === null &&
    controller.cadastrarServico(1, 'Banho', -50, 30) === null
);

verificar(
    'Recusar serviço com duração zero ou negativa',
    controller.cadastrarServico(1, 'Banho', 100, 0) === null &&
    controller.cadastrarServico(1, 'Banho', 100, -15) === null
);

// 4. Forçar erros em realizarAtendimento()
verificar(
    'Recusar atendimento quando faltam objetos (animal, veterinário ou serviço)',
    controller.realizarAtendimento(1, '2026-12-01', 'Check-up') === null
);

// Completa os cadastros válidos para testar bloqueios de fluxo
controller.cadastrarAnimal(2, 'Mia', 'Gato', 'Siamês', 2, 4.2, 'Fêmea');
controller.cadastrarVeterinario(1, 'Dr. Pedro', 'CRMV-RS 9999', 'Felinos');
controller.cadastrarServico(1, 'Vacina', 120, 20);

verificar(
    'Recusar atendimento com data em branco',
    controller.realizarAtendimento(1, '   ', 'Vacinação anual') === null
);

const atendimento = controller.realizarAtendimento(1, '2026-12-01', 'Vacinação anual');
verificar('Criar atendimento válido quando todos os objetos existem', atendimento !== null);

verificar(
    'Impedir abrir segundo atendimento enquanto o primeiro está "Em andamento"',
    controller.realizarAtendimento(2, '2026-12-02', 'Novo atendimento') === null
);

// 5. Forçar erros de pagamento, finalização, cancelamento e desconto
verificar(
    'Recusar finalização antes de pagar',
    !controller.finalizarAtendimento()
);

verificar(
    'Recusar pagamento com valor menor que o serviço (R$ 80 para R$ 120)',
    !controller.registrarPagamento('PIX', 80, '2026-12-01')
);

verificar(
    'Recusar pagamento com forma ou data vazias',
    !controller.registrarPagamento('   ', 120, '2026-12-01') &&
    !controller.registrarPagamento('PIX', 120, '   ')
);

// Paga corretamente e tenta pagar duas vezes
controller.registrarPagamento('PIX', 120, '2026-12-01');
verificar(
    'Recusar pagamento duplicado no mesmo atendimento',
    !controller.registrarPagamento('Dinheiro', 120, '2026-12-01')
);

// Finaliza e tenta cancelar
controller.finalizarAtendimento();
verificar(
    'Recusar cancelamento de atendimento já finalizado',
    !controller.cancelarAtendimento()
);

// Testa exceção de desconto inválido (try/catch)
let descontoInvalidoBloqueado = false;
try {
    atendimento?.calcularValorComDesconto(150);
} catch {
    descontoInvalidoBloqueado = true;
}
verificar('Lançar erro ao simular desconto fora de 0 a 100%', descontoInvalidoBloqueado);

view.exibirMensagem('\n=== 🏁 FIM DOS TESTES ===');