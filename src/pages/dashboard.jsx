import { useState } from 'react';
import { BarChart, Bar, Area, AreaChart, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import { useData } from '../context/DataContext';
import Filtros from '../components/Filtros';

// Card genérico para perguntas de múltipla escolha (Q1–Q4)
const CardDistribuicao = ({ titulo, cor, corBg, dados }) => (
  <div className="col-md-6">
    <div className="card border-0 shadow-sm h-100">
      <div className="card-body">
        <h5 className="card-title mb-1" style={{ color: cor }}>{titulo}</h5>
        <p className="text-muted small mb-3">
          {dados.total} resposta{dados.total !== 1 ? 's' : ''}
          {dados.outros > 0 && ` · ${dados.outros} outro(s)`}
        </p>
        <div className="table-responsive">
          <table className="table table-sm table-hover mb-0">
            <tbody>
              {dados.distribuicao.map(({ label, quantidade, percentual }) => (
                <tr key={label}>
                  <td style={{ fontSize: '0.85rem', verticalAlign: 'middle', maxWidth: '240px' }}>{label}</td>
                  <td style={{ width: '42px', textAlign: 'right', verticalAlign: 'middle' }}>
                    <span className="badge" style={{ backgroundColor: corBg, color: cor }}>{quantidade}</span>
                  </td>
                  <td style={{ width: '130px', verticalAlign: 'middle' }}>
                    <div className="d-flex align-items-center gap-1">
                      <div className="progress flex-grow-1" style={{ height: '14px' }}>
                        <div
                          className="progress-bar"
                          style={{ width: `${percentual}%`, backgroundColor: cor }}
                        />
                      </div>
                      <strong style={{ fontSize: '0.75rem', minWidth: '38px', textAlign: 'right' }}>
                        {percentual}%
                      </strong>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
);

// Card para perguntas de escala numérica (Q5–Q6, escala 1–5)
const CardNota = ({ titulo, subtitulo, cor, escalaMax, dados }) => (
  <div className="col-md-6">
    <div className="card border-0 shadow-sm h-100">
      <div className="card-body">
        <h5 className="card-title mb-1" style={{ color: cor }}>{titulo}</h5>
        <p className="text-muted small mb-3">{subtitulo} · {dados.total} resposta{dados.total !== 1 ? 's' : ''}</p>
        <div className="d-flex align-items-center gap-4">
          <div className="text-center" style={{ minWidth: '80px' }}>
            <div style={{ fontSize: '3rem', fontWeight: 'bold', color: cor, lineHeight: 1 }}>
              {dados.media.toFixed(1)}
            </div>
            <small className="text-muted">/ {escalaMax}</small>
          </div>
          <div className="flex-grow-1">
            {dados.distribuicao.map(({ nota, quantidade, percentual }) => (
              <div key={nota} className="d-flex align-items-center gap-2 mb-1">
                <span style={{ fontSize: '0.8rem', minWidth: '16px', fontWeight: 600 }}>{nota}</span>
                <div className="progress flex-grow-1" style={{ height: '16px' }}>
                  <div className="progress-bar" style={{ width: `${percentual}%`, backgroundColor: cor }} />
                </div>
                <span className="text-muted" style={{ fontSize: '0.75rem', minWidth: '65px' }}>
                  {quantidade} ({percentual}%)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
);

const Dashboard = () => {
  const { loading, error, getMetrics, getCheckInsPorAtivacao, getCheckInsPorDia, getPicosPorHorario, getFunnelData, getDistribuicaoFaixaEtaria, getCheckinsPortAtivacaoPorDia, getAnalisePesquisaRio2C, filters, updateFilters } = useData();
  const [ativacaoSelecionada, setAtivacaoSelecionada] = useState(null);
  const [dataSelecionadaPicos, setDataSelecionadaPicos] = useState(null);

  // Obter métricas do contexto
  const metrics = getMetrics();

  // Obter dados de distribuição
  const distribuicaoFaixaEtaria = getDistribuicaoFaixaEtaria();

  // Obter dados de check-ins por ativação por dia
  const dadosTabelaAtivacoes = getCheckinsPortAtivacaoPorDia();

  // Obter dados da pesquisa Rio2C
  const dadosPesquisaRio2C = getAnalisePesquisaRio2C();

  // Obter dados do gráfico de ativações (Top 10)
  const chartData = getCheckInsPorAtivacao().slice(0, 10);

  // Obter dados do gráfico de check-ins por dia
  const chartDataPorDia = getCheckInsPorDia();

  // Obter dados de picos por horário
  const { chartData: chartDataPicos, datasDisponiveis: datasDisponiveisPicos } = getPicosPorHorario(dataSelecionadaPicos);

  // Obter dados do funil de conversão
  const funnelData = getFunnelData();

  // Handler para clicar na barra
  const handleBarClick = (data) => {
    if (ativacaoSelecionada === data.id) {
      // Se clicar na mesma ativação, desseleciona
      setAtivacaoSelecionada(null);
      const newFilters = { ...filters };
      delete newFilters.ativacaoSelecionada;
      updateFilters(newFilters);
    } else {
      // Seleciona nova ativação
      setAtivacaoSelecionada(data.id);
      updateFilters({
        ...filters,
        ativacaoSelecionada: data.id
      });
    }
  };

  // Tooltip customizado para gráfico de ativações
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="card shadow-sm" style={{ padding: '10px', border: '1px solid #ccc' }}>
          <p className="mb-1" style={{ fontWeight: 'bold' }}>{data.nome}</p>
          <p className="mb-1" style={{ color: '#0d6efd' }}>
            Check-ins: <strong>{data.checkins}</strong>
          </p>
          <p className="mb-0" style={{ color: '#ffc107' }}>
            Média Avaliação: <strong>{data.mediaAvaliacao.toFixed(2)}</strong> ⭐
          </p>
        </div>
      );
    }
    return null;
  };

  // Tooltip customizado para gráfico por dia
  const CustomTooltipPorDia = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="card shadow-sm" style={{ padding: '10px', border: '1px solid #ccc' }}>
          <p className="mb-1" style={{ fontWeight: 'bold' }}>{data.dataFormatada}</p>
          <p className="mb-1" style={{ color: '#198754' }}>
            Check-ins: <strong>{data.checkins}</strong>
          </p>
          <p className="mb-0" style={{ color: '#ffc107' }}>
            Média Avaliação: <strong>{data.mediaAvaliacao > 0 ? data.mediaAvaliacao.toFixed(2) : 'Sem avaliações'}</strong> {data.mediaAvaliacao > 0 && '⭐'}
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="container mt-5">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Carregando...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger" role="alert">
          <h4 className="alert-heading">Erro ao carregar dados</h4>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Logos Responsivas */}
      <div className="row mb-4">
        <div className="col-12 d-flex justify-content-center">
          <div
            className="d-flex flex-nowrap justify-content-center align-items-center gap-4 px-4 py-3 logo-panel"
            style={{
              background: 'rgba(2, 0, 64, 0.78)',
              borderRadius: '16px',
              backdropFilter: 'blur(4px)'
            }}
          >
            <img
              src="/images/logo_rio2c_white.svg"
              alt="Rio2C"
              style={{
                height: '64px',
                width: 'auto',
                maxWidth: '170px',
                objectFit: 'contain',
                flexShrink: 0
              }}
            />
            <img
              src="/images/minc-logo.png"
              alt="Ministério da Cultura - Governo do Brasil"
              style={{
                height: '64px',
                width: 'auto',
                maxWidth: '240px',
                objectFit: 'contain',
                filter: 'brightness(0) invert(1)',
                flexShrink: 0
              }}
            />
          </div>
        </div>
      </div>

      {/* Componente de Filtros */}
      <Filtros />

      {/* Alerta de Ativação Selecionada */}
      {ativacaoSelecionada && (
        <div className="alert alert-warning alert-dismissible fade show" role="alert">
          <strong>Filtro Ativo:</strong> Mostrando dados apenas dos usuários da ativação selecionada.
          <button
            type="button"
            className="btn-close"
            onClick={() => {
              setAtivacaoSelecionada(null);
              const newFilters = { ...filters };
              delete newFilters.ativacaoSelecionada;
              updateFilters(newFilters);
            }}
          ></button>
        </div>
      )}

      {/* Cards de Métricas */}
      <div className="row g-3 mb-4 metric-cards">
        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-subtitle mb-2 text-muted">Total de Usuários com Ativações</h6>
                  <h2 className="card-title mb-0 mt-2" style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#0d6efd' }}>
                    {metrics.totalUsuariosComAtivacoes}
                  </h2>
                </div>
                <div className="bg-primary bg-opacity-10 rounded-circle p-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="#0d6efd" className="bi bi-people-fill" viewBox="0 0 16 16">
                    <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7Zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5.784 6A2.238 2.238 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.325 6.325 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1h4.216ZM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-subtitle mb-2 text-muted">Total de Check-ins</h6>
                  <h2 className="card-title mb-0 mt-2" style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#198754' }}>
                    {metrics.totalCheckins}
                  </h2>
                </div>
                <div className="bg-success bg-opacity-10 rounded-circle p-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="#198754" className="bi bi-check-circle-fill" viewBox="0 0 16 16">
                    <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zm-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-subtitle mb-2 text-muted">Pesquisas Realizadas</h6>
                  <h2 className="card-title mb-0 mt-2" style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#6f42c1' }}>
                    {dadosPesquisaRio2C?.totalRespostas ?? 0}
                  </h2>
                </div>
                <div className="rounded-circle p-3" style={{ backgroundColor: 'rgba(111,66,193,0.1)' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="#6f42c1" className="bi bi-clipboard2-check-fill" viewBox="0 0 16 16">
                    <path d="M10 .5a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5.5.5 0 0 1-.5.5.5.5 0 0 0-.5.5V2a.5.5 0 0 0 .5.5h5A.5.5 0 0 0 11 2v-.5a.5.5 0 0 0-.5-.5.5.5 0 0 1-.5-.5Z"/>
                    <path d="M4.085 1H3.5A1.5 1.5 0 0 0 2 2.5v12A1.5 1.5 0 0 0 3.5 16h9a1.5 1.5 0 0 0 1.5-1.5v-12A1.5 1.5 0 0 0 12.5 1h-.585c.055.156.085.325.085.5V2a1.5 1.5 0 0 1-1.5 1.5h-5A1.5 1.5 0 0 1 4 2v-.5c0-.175.03-.344.085-.5Zm6.769 6.854-4 4a.5.5 0 0 1-.708 0l-2-2a.5.5 0 1 1 .708-.708L6.5 10.793l3.646-3.647a.5.5 0 0 1 .708.708Z"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-subtitle mb-2 text-muted">Avaliação das Ativações</h6>
                  <h2 className="card-title mb-0 mt-2" style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#ffc107' }}>
                    {metrics.mediaGeralAvaliacoes.toFixed(2)}
                  </h2>
                  <small className="text-muted">de 5.00</small>
                </div>
                <div className="bg-warning bg-opacity-10 rounded-circle p-3" style={{ backgroundColor: 'rgba(255, 193, 7, 0.1)' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="#ffc107" className="bi bi-star-fill" viewBox="0 0 16 16">
                    <path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Linha 1: Distribuição por Faixa Etária | Check-ins por Dia | Visão Geral de Atividades */}
      <div className="row g-3 mb-4">
        {/* Distribuição por Faixa Etária */}
        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title mb-1" style={{ color: '#6f42c1' }}>Distribuição por Faixa Etária</h5>
              <p className="text-muted small mb-3">
                {distribuicaoFaixaEtaria.reduce((s, i) => s + i.quantidade, 0)} usuário{distribuicaoFaixaEtaria.reduce((s, i) => s + i.quantidade, 0) !== 1 ? 's' : ''}
              </p>
              <div className="table-responsive">
                <table className="table table-sm table-hover mb-0">
                  <tbody>
                    {distribuicaoFaixaEtaria.map((item) => (
                      <tr key={item.faixa}>
                        <td style={{ fontSize: '0.85rem', verticalAlign: 'middle' }}>{item.label}</td>
                        <td style={{ width: '42px', textAlign: 'right', verticalAlign: 'middle' }}>
                          <span className="badge" style={{ backgroundColor: 'rgba(111,66,193,0.15)', color: '#6f42c1' }}>{item.quantidade}</span>
                        </td>
                        <td style={{ width: '130px', verticalAlign: 'middle' }}>
                          <div className="d-flex align-items-center gap-1">
                            <div className="progress flex-grow-1" style={{ height: '14px' }}>
                              <div className="progress-bar" style={{ width: `${item.percentual}%`, backgroundColor: '#6f42c1' }} />
                            </div>
                            <strong style={{ fontSize: '0.75rem', minWidth: '38px', textAlign: 'right' }}>
                              {item.percentual}%
                            </strong>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Check-ins por Dia */}
        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title mb-2">Check-ins por Dia</h5>
              <p className="text-muted small mb-4">
                Visualize a distribuição de check-ins ao longo dos dias
              </p>
              {chartDataPorDia.length > 0 ? (
                <div className="chart-container" style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartDataPorDia}
                    margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="dataFormatada"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      style={{ fontSize: '11px' }}
                    />
                    <YAxis style={{ fontSize: '11px' }} />
                    <Tooltip content={<CustomTooltipPorDia />} />
                    <Legend />
                    <Bar
                      dataKey="checkins"
                      fill="#198754"
                      name="Check-ins"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-center py-5">
                  <p className="text-muted">Nenhum dado disponível para exibir</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Visão Geral de Atividades */}
        <div className="col-md-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h5 className="card-title mb-2">Visão Geral de Atividades</h5>
              <p className="text-muted small mb-4">
                Total de registros por tipo de atividade
              </p>
              {funnelData.length > 0 ? (
                <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
                  <div style={{ width: '100%' }}>
                    {funnelData.map((item, index) => {
                      const adjustedWidth = Math.max(40, item.percentual);
                      return (
                        <div
                          key={index}
                          className="mb-2"
                          style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                        >
                          <div
                            style={{
                              width: `${adjustedWidth}%`,
                              backgroundColor: item.cor,
                              color: 'white',
                              padding: '14px 16px',
                              borderRadius: '10px',
                              textAlign: 'center',
                              fontSize: '13px',
                              fontWeight: '600',
                              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                              transition: 'all 0.3s ease',
                              cursor: 'default',
                              position: 'relative',
                              overflow: 'hidden'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = 'translateY(-3px)';
                              e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.15)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
                            }}
                          >
                            <div style={{
                              position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                              background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%)',
                              pointerEvents: 'none'
                            }}></div>
                            <div style={{ position: 'relative', zIndex: 1 }}>
                              <div style={{ fontSize: '12px', marginBottom: '6px', opacity: 0.95 }}>{item.etapa}</div>
                              <div style={{ fontSize: '24px', fontWeight: 'bold', letterSpacing: '1px' }}>
                                {item.quantidade.toLocaleString('pt-BR')}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-5">
                  <p className="text-muted">Nenhum dado disponível para exibir</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Linha 2: Check-ins por Ativação (Top 10) | Picos de Horário de Check-ins */}
      <div className="row g-3 mb-4">
        {/* Check-ins por Ativação (Top 10) */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <h5 className="card-title mb-2">Check-ins por Ativação (Top 10)</h5>
                  <p className="text-muted small mb-0">
                    Clique em uma barra para filtrar os dados por ativação
                  </p>
                </div>
                <div className="text-end" style={{ minWidth: '120px' }}>
                  <div style={{ fontSize: '0.7rem', color: '#6c757d', marginBottom: '2px' }}>Média Geral</div>
                  <div className="d-flex align-items-center justify-content-end">
                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ffc107' }}>
                      {metrics.mediaGeralAvaliacoes.toFixed(2)}
                    </span>
                    <span style={{ fontSize: '0.9rem', color: '#ffc107', marginLeft: '4px' }}>⭐</span>
                  </div>
                  <div style={{ fontSize: '0.65rem', color: '#adb5bd' }}>de 5.00</div>
                </div>
              </div>
              {chartData.length > 0 ? (
                <div className="chart-container" style={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis
                      type="category"
                      dataKey="nome"
                      width={160}
                      style={{ fontSize: '11px' }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Bar
                      dataKey="checkins"
                      name="Check-ins"
                      radius={[0, 8, 8, 0]}
                      onClick={handleBarClick}
                      cursor="pointer"
                    >
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={ativacaoSelecionada === null || ativacaoSelecionada === entry.id ? '#0d6efd' : '#c0c0c0'}
                          opacity={ativacaoSelecionada === null || ativacaoSelecionada === entry.id ? 1 : 0.3}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-center py-5">
                  <p className="text-muted">Nenhum dado disponível para exibir</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Picos de Horário de Check-ins */}
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h5 className="card-title mb-2">Picos de Horário de Check-ins</h5>
                  <p className="text-muted small mb-0">
                    Horários com maior número de check-ins
                  </p>
                </div>
                <div style={{ minWidth: '150px' }}>
                  <select
                    className="form-select form-select-sm"
                    value={dataSelecionadaPicos || ''}
                    onChange={(e) => setDataSelecionadaPicos(e.target.value || null)}
                  >
                    <option value="">Todas as datas</option>
                    {datasDisponiveisPicos.map((data) => (
                      <option key={data.valor} value={data.valor}>
                        {data.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {chartDataPicos.length > 0 ? (
                <div className="chart-container" style={{ height: 400 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={chartDataPicos}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                  >
                    <defs>
                      <linearGradient id="colorCriacoes" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6f42c1" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#6f42c1" stopOpacity={0.1}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="horaFormatada"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                      labelStyle={{ fontWeight: 'bold' }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="check-ins"
                      stroke="#6f42c1"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorCriacoes)"
                      name="Check-ins"
                    />
                  </AreaChart>
                </ResponsiveContainer>
                </div>
              ) : (
                <div className="text-center py-5">
                  <p className="text-muted">Nenhum dado disponível para exibir</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Card: Tabela de Check-ins por Ativação por Dia */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex align-items-center mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="#198754" className="bi bi-table me-2" viewBox="0 0 16 16">
                  <path d="M0 2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2zm15 2h-4v3h4V4zm0 4h-4v3h4V8zm0 4h-4v3h3a1 1 0 0 0 1-1v-2zm-5 3v-3H6v3h4zm-5 0v-3H1v2a1 1 0 0 0 1 1h3zm-4-4h4V8H1v3zm0-4h4V4H1v3zm5-3v3h4V4H6zm4 4H6v3h4V8z"/>
                </svg>
                <h5 className="card-title mb-0">Check-ins por Ativação por Dia</h5>
              </div>
              <p className="text-muted small mb-4">Visualize quantos check-ins foram realizados em cada ativação divididos por dia</p>

              {dadosTabelaAtivacoes.ativacoes.length > 0 ? (
                <div className="table-responsive">
                  <table className="table table-hover table-bordered align-middle tabela-ativacoes">
                    <thead className="table-dark">
                      <tr>
                        <th className="text-center" style={{ minWidth: '200px' }}>Ativação</th>
                        {dadosTabelaAtivacoes.dias.map((dia, index) => {
                          const dataFormatada = new Date(dia + 'T00:00:00').toLocaleDateString('pt-BR', {
                            day: '2-digit',
                            month: '2-digit'
                          });
                          return (
                            <th key={index} className="text-center" style={{ minWidth: '100px' }}>
                              Dia {index + 1}
                              <br />
                              <small className="text-white-50">{dataFormatada}</small>
                            </th>
                          );
                        })}
                        <th className="text-center bg-primary text-white" style={{ minWidth: '120px' }}>
                          Acumulado Total
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {dadosTabelaAtivacoes.ativacoes.map((ativacao, index) => (
                        <tr key={index}>
                          <td className="fw-semibold">
                            {ativacao.nome}
                            <br />
                            <small className="text-muted">{ativacao.tipo?.replace(/_/g, ' ')}</small>
                          </td>
                          {dadosTabelaAtivacoes.dias.map((dia, diaIndex) => {
                            const valor = ativacao.dadosDia[dia] || 0;
                            return (
                              <td key={diaIndex} className="text-center">
                                {valor > 0 ? (
                                  <span className="badge bg-success">{valor}</span>
                                ) : (
                                  <span className="text-muted">-</span>
                                )}
                              </td>
                            );
                          })}
                          <td className="text-center bg-light">
                            <strong className="text-primary" style={{ fontSize: '1.1rem' }}>
                              {ativacao.total}
                            </strong>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="table-secondary">
                      <tr>
                        <td className="fw-bold">TOTAL GERAL</td>
                        {dadosTabelaAtivacoes.dias.map((dia, diaIndex) => {
                          const totalDia = dadosTabelaAtivacoes.ativacoes.reduce(
                            (sum, ativacao) => sum + (ativacao.dadosDia[dia] || 0),
                            0
                          );
                          return (
                            <td key={diaIndex} className="text-center fw-bold">
                              {totalDia}
                            </td>
                          );
                        })}
                        <td className="text-center bg-primary text-white fw-bold" style={{ fontSize: '1.2rem' }}>
                          {dadosTabelaAtivacoes.ativacoes.reduce((sum, ativacao) => sum + ativacao.total, 0)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ) : (
                <div className="alert alert-info">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-info-circle me-2" viewBox="0 0 16 16">
                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                    <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"/>
                  </svg>
                  Nenhum dado disponível com os filtros atuais.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Seção de Pesquisa Rio2C ──────────────────────────────────── */}
      {dadosPesquisaRio2C && (
        <>
          {/* Divisor */}
          <div className="row my-5">
            <div className="col-12">
              <hr style={{ borderColor: '#333290', borderWidth: '2px' }} />
              <h2 className="text-center mt-4 mb-1" style={{ color: '#333290' }}>Pesquisa Rio2C</h2>
              <p className="text-center text-muted mb-4">
                Total de respostas: <strong>{dadosPesquisaRio2C.totalRespostas}</strong>
              </p>
            </div>
          </div>

          {/* Row 1 — Q1 Faixa etária + Q2 Área de atuação */}
          <div className="row g-3 mb-4">
            <CardDistribuicao
              titulo="1. Qual a sua faixa etária?"
              cor="#6f42c1"
              corBg="rgba(111,66,193,0.1)"
              dados={dadosPesquisaRio2C.q1}
            />
            <CardDistribuicao
              titulo="2. Qual a sua principal área de atuação?"
              cor="#0d6efd"
              corBg="rgba(13,110,253,0.1)"
              dados={dadosPesquisaRio2C.q2}
            />
          </div>

          {/* Row 2 — Q3 Gênero + Q4 Motivação */}
          <div className="row g-3 mb-4">
            <CardDistribuicao
              titulo="3. Com qual gênero você se identifica?"
              cor="#20c997"
              corBg="rgba(32,201,151,0.1)"
              dados={dadosPesquisaRio2C.q3}
            />
            <CardDistribuicao
              titulo="4. O que te motivou a visitar o estande do MinC?"
              cor="#fd7e14"
              corBg="rgba(253,126,20,0.1)"
              dados={dadosPesquisaRio2C.q4}
            />
          </div>

          {/* Row 3 — Q5 + Q6 escalas 1–5 */}
          <div className="row g-3 mb-4">
            <CardNota
              titulo="5. O MinC como articulador da economia criativa"
              subtitulo="1 – Nem um pouco → 5 – Muito!"
              cor="#ffc107"
              escalaMax={5}
              dados={dadosPesquisaRio2C.q5}
            />
            <CardNota
              titulo="6. O MinC na defesa da soberania cultural e acesso à cultura"
              subtitulo="1 – Nem um pouco → 5 – Muito!"
              cor="#ffc107"
              escalaMax={5}
              dados={dadosPesquisaRio2C.q6}
            />
          </div>

          {/* Row 4 — Q7 NPS 1–10 */}
          <div className="row g-3 mb-4">
            <div className="col-12">
              <div className="card border-0 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title mb-1" style={{ color: '#198754' }}>
                    7. De 1 a 10, quanto você recomendaria o Rio2C para conhecidos?
                  </h5>
                  <p className="text-muted small mb-4">Escala de 1 (não recomendaria) a 10 (recomendaria muito)</p>
                  <div className="d-flex align-items-center gap-4 mb-4">
                    <div className="text-center">
                      <div style={{ fontSize: '3rem', fontWeight: 'bold', color: '#198754', lineHeight: 1 }}>
                        {dadosPesquisaRio2C.q7.media.toFixed(1)}
                      </div>
                      <small className="text-muted">média / 10</small>
                    </div>
                    <div className="flex-grow-1">
                      {dadosPesquisaRio2C.q7.distribuicao.map(({ nota, quantidade, percentual }) => (
                        <div key={nota} className="d-flex align-items-center gap-2 mb-1">
                          <span
                            className={`badge ${nota <= 6 ? 'bg-danger' : nota <= 8 ? 'bg-warning text-dark' : 'bg-success'}`}
                            style={{ minWidth: '28px' }}
                          >
                            {nota}
                          </span>
                          <div className="progress flex-grow-1" style={{ height: '18px' }}>
                            <div
                              className={`progress-bar ${nota <= 6 ? 'bg-danger' : nota <= 8 ? 'bg-warning' : 'bg-success'}`}
                              style={{ width: `${percentual}%` }}
                            />
                          </div>
                          <span className="text-muted" style={{ fontSize: '0.78rem', minWidth: '70px' }}>
                            {quantidade} ({percentual}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="d-flex gap-3 justify-content-center">
                    <span className="badge bg-danger">1–6 Detratores</span>
                    <span className="badge bg-warning text-dark">7–8 Neutros</span>
                    <span className="badge bg-success">9–10 Promotores</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 5 — Q8 Sugestões abertas */}
          {dadosPesquisaRio2C.q8.length > 0 && (
            <div className="row g-3 mb-4">
              <div className="col-12">
                <div className="card border-0 shadow-sm">
                  <div className="card-body">
                    <h5 className="card-title mb-1 text-secondary">
                      8. Sugestões, críticas ou elogios
                    </h5>
                    <p className="text-muted small mb-3">
                      {dadosPesquisaRio2C.q8.length} resposta{dadosPesquisaRio2C.q8.length !== 1 ? 's' : ''}
                    </p>
                    <ul
                      className="list-group list-group-flush"
                      style={{ maxHeight: '320px', overflowY: 'auto' }}
                    >
                      {dadosPesquisaRio2C.q8.map((texto, i) => (
                        <li key={i} className="list-group-item px-0 py-2 border-bottom">
                          <span style={{ fontSize: '0.9rem' }}>{texto}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

    </div>
  );
};

export default Dashboard;
