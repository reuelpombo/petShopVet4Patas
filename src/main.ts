import { AtendimentoController } from './controller/AtendimentoController';
import { AtendimentoView } from './view/AtendimentoView';

const controller = new AtendimentoController();
const view = new AtendimentoView();

view.exibirTitulo();

const cliente = controller.cadastrarCliente(1, 'Mariana Souza', '123.456.789-00', '(51) 99999-9999', 'mariana@email.com');
const animal = controller.cadastrarAnimal(1, 'Thor', 'Cachorro', 'Golden Retriever', 4, 32.5, 'Macho');
const veterinario = controller.cadastrarVeterinario(1, 'Dra. Camila Martins', 'CRMV-RS 12345', 'Clínica Geral', '(51) 98888-8888');
const servico = controller.cadastrarServico(1, 'Consulta veterinária', 150, 40);

view.exibirCliente(cliente);
if (animal) view.exibirAnimal(animal);
view.exibirVeterinario(veterinario);
if (servico) view.exibirServico(servico);

const atendimento = controller.realizarAtendimento(1, '2026-11-30', 'Animal apresentou falta de apetite.');
if (atendimento) {
    view.exibirAtendimento(atendimento);
    view.exibirDesconto(atendimento.calcularValorComDesconto(10));
    controller.alterarObservacoes('Animal examinado. Orientações fornecidas ao responsável.');
    view.exibirMensagem(controller.finalizarAtendimento() ? 'Finalizado.' : 'Finalização sem pagamento recusada.');
    view.exibirMensagem(controller.registrarPagamento('PIX', 100, '2026-11-30') ? 'Pagamento confirmado.' : 'Pagamento insuficiente recusado.');
    view.exibirMensagem(controller.registrarPagamento('PIX', 150, '2026-11-30') ? 'Pagamento confirmado.' : 'Erro no pagamento.');
    view.exibirMensagem(controller.finalizarAtendimento() ? '✅ Atendimento finalizado.' : 'Erro na finalização.');
    view.exibirMensagem(controller.cancelarAtendimento() ? 'Cancelado.' : 'Cancelamento de atendimento finalizado recusado.');
    view.exibirAtendimento(atendimento);
} else {
    view.exibirMensagem('Erro: atendimento não criado.');
}

// Novo atendimento após o encerramento do anterior, sem guardar histórico.
const segundo = controller.realizarAtendimento(2, '2026-12-01', 'Retorno agendado.');
if (segundo) {
    view.exibirMensagem(controller.cancelarAtendimento() ? '✅ Segundo atendimento cancelado.' : 'Erro no cancelamento.');
    view.exibirMensagem(controller.finalizarAtendimento() ? 'Finalizado.' : 'Finalização de atendimento cancelado recusada.');
    view.exibirAtendimento(segundo);
}