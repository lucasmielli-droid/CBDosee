import React, { useState, useEffect } from 'react';
import { Calculator, User, Calendar, Download, History, AlertCircle, CheckCircle } from 'lucide-react';

const CBDoseApp = () => {
  const [activeTab, setActiveTab] = useState('adulto');
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [calculations, setCalculations] = useState([]);

  // Adulto states
  const [doseDiaria, setDoseDiaria] = useState(200);
  const [concentracaoAdulto, setConcentracaoAdulto] = useState(100);

  // Criança states
  const [concentracaoCrianca, setConcentracaoCrianca] = useState(50);
  const [dosePorKg, setDosePorKg] = useState(5);
  const [peso, setPeso] = useState(20);

  const concentracoes = [20, 50, 100, 200];

  // Doses: 20, 40, 60, 80, 100, 125, 150... até 600, depois 700, 800, 900, 1000
  const dosesDiarias = [
    ...Array.from({length: 5}, (_, i) => 20 + i * 20), // 20, 40, 60, 80, 100
    ...Array.from({length: 21}, (_, i) => 100 + i * 25), // 100, 125, 150... até 600
    700, 800, 900, 1000
  ].filter((v, i, arr) => arr.indexOf(v) === i).sort((a, b) => a - b);

  const dosesPorKg = [2.5, 5, 10, 15, 20, 25];
  const pesos = Array.from({length: 39}, (_, i) => i + 2);

  // Cálculos Adulto
  const calcularAdulto = () => {
    const dosePorTomada = doseDiaria / 2;
    const volumePorTomada = dosePorTomada / concentracaoAdulto;
    const volumeArredondado = Math.round(volumePorTomada / 0.25) * 0.25;

    let status = '';
    let sugestao = '';
    if (volumeArredondado < 0.5) {
      status = 'Abaixo da escala ⚠️';
      sugestao = 'Use concentração menor (frasco mais diluído)';
    } else if (volumeArredondado > 3.0) {
      status = 'Acima da escala ⚠️';
      sugestao = 'Use concentração maior (frasco mais concentrado)';
    } else {
      status = 'Dentro da escala ✅';
      sugestao = '—';
    }

    const diasFrasco = 30 / (2 * volumeArredondado);

    let melhorConc = concentracaoAdulto;
    let menorDif = 9999;

    concentracoes.forEach(conc => {
      const vol = dosePorTomada / conc;
      const volArr = Math.round(vol / 0.25) * 0.25;
      const dias = 30 / (2 * volArr);
      const dif = Math.abs(dias - 30);

      if (volArr >= 0.5 && volArr <= 3.0 && dif < menorDif) {
        menorDif = dif;
        melhorConc = conc;
      }
    });

    return {
      dosePorTomada: dosePorTomada.toFixed(1),
      volumePorTomada: volumeArredondado.toFixed(2),
      status,
      sugestao,
      diasFrasco: diasFrasco.toFixed(1),
      concentracaoIdeal: melhorConc
    };
  };

  // Cálculos Criança
  const calcularCrianca = () => {
    const doseDiariaTotal = dosePorKg * peso;
    const dosePorTomada = doseDiariaTotal / 2;
    const doseVisual = Math.max(20, Math.ceil(dosePorTomada / 5) * 5);
    const volumePorTomada = dosePorTomada / concentracaoCrianca;
    const volumeArredondado = Math.round(volumePorTomada / 0.25) * 0.25;

    let status = '';
    if (volumeArredondado < 0.5) {
      status = 'Abaixo da escala ⚠️';
    } else if (volumeArredondado > 3.0) {
      status = 'Acima da escala ⚠️';
    } else {
      status = 'Dentro da escala ✅';
    }

    const diasFrasco = 30 / (doseDiariaTotal / concentracaoCrianca);

    let melhorConc = concentracaoCrianca;
    let menorDif = 9999;

    concentracoes.forEach(conc => {
      const vol = dosePorTomada / conc;
      const volArr = Math.round(vol / 0.25) * 0.25;
      const dias = 30 / (2 * volArr);
      const dif = Math.abs(dias - 30);

      if (volArr >= 0.5 && volArr <= 3.0 && dif < menorDif) {
        menorDif = dif;
        melhorConc = conc;
      }
    });

    return {
      doseDiariaTotal: doseDiariaTotal.toFixed(1),
      dosePorTomada: dosePorTomada.toFixed(1),
      doseVisual,
      volumePorTomada: volumeArredondado.toFixed(2),
      status,
      diasFrasco: diasFrasco.toFixed(1),
      concentracaoIdeal: melhorConc
    };
  };

  const resultadoAdulto = calcularAdulto();
  const resultadoCrianca = calcularCrianca();

  const salvarCalculo = () => {
    if (!patientName || !patientAge) {
      alert('Por favor, preencha nome e idade do paciente');
      return;
    }

    const novoCalculo = {
      id: Date.now(),
      data: new Date().toLocaleString('pt-BR'),
      paciente: patientName,
      idade: patientAge,
      tipo: activeTab,
      resultados: activeTab === 'adulto' ? {
        doseDiaria,
        concentracao: concentracaoAdulto,
        ...resultadoAdulto
      } : {
        peso,
        dosePorKg,
        concentracao: concentracaoCrianca,
        ...resultadoCrianca
      }
    };

    setCalculations([novoCalculo, ...calculations]);
    alert('Cálculo salvo no histórico!');
  };

  const exportarPDF = () => {
    const resultado = activeTab === 'adulto' ? resultadoAdulto : resultadoCrianca;
    const tipo = activeTab === 'adulto' ? 'Adulto' : 'Pediátrico';

    let conteudo = `
CBDose - Calculadora de Dose de CBD
=====================================

Paciente: ${patientName || 'Não informado'}
Idade: ${patientAge || 'Não informada'} anos
Data: ${new Date().toLocaleString('pt-BR')}
Tipo: ${tipo}

`;

    if (activeTab === 'adulto') {
      conteudo += `
DADOS DE ENTRADA:
- Dose Diária: ${doseDiaria} mg
- Concentração: ${concentracaoAdulto} mg/mL

RESULTADOS:
- Dose por Tomada: ${resultado.dosePorTomada} mg
- Volume por Tomada: ${resultado.volumePorTomada} mL
- Status: ${resultado.status}
- Sugestão: ${resultado.sugestao}
- Duração do Frasco (30mL): ${resultado.diasFrasco} dias
- Concentração Ideal para 30 dias: ${resultado.concentracaoIdeal} mg/mL
`;
    } else {
      conteudo += `
DADOS DE ENTRADA:
- Peso: ${peso} kg
- Dose: ${dosePorKg} mg/kg/dia
- Concentração: ${concentracaoCrianca} mg/mL

RESULTADOS:
- Dose Diária Total: ${resultado.doseDiariaTotal} mg
- Dose por Tomada: ${resultado.dosePorTomada} mg (visual: ${resultado.doseVisual} mg)
- Volume por Tomada: ${resultado.volumePorTomada} mL
- Status: ${resultado.status}
- Duração do Frasco (30mL): ${resultado.diasFrasco} dias
- Concentração Ideal para 30 dias: ${resultado.concentracaoIdeal} mg/mL
`;
    }

    const blob = new Blob([conteudo], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CBDose_${patientName || 'calculo'}_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.txt`;
    a.click();
  };

  const Seringa = ({ volume }) => {
    const vol = parseFloat(volume);
    const percentage = vol < 0.5 ? 5 : ((vol - 0.5) / 2.5) * 100;
    const clampedPercentage = Math.max(5, Math.min(100, percentage));

    return (
      <div className="flex flex-col items-center my-4">
        <div className="relative w-16 h-64 bg-gray-100 rounded-lg border-2 border-gray-300">
          <div 
            className="absolute bottom-0 w-full rounded-b-lg transition-all duration-500"
            style={{
              height: `${clampedPercentage}%`,
              background: 'linear-gradient(to top, #CD7F32, #E9C891)'
            }}
          />
          {[0.5, 1.0, 1.5, 2.0, 2.5, 3.0].map((mark) => (
            <div key={mark} className="absolute right-0 w-full" style={{ bottom: `${((mark - 0.5) / 2.5) * 100}%` }}>
              <div className="flex items-center">
                <div className="w-full h-px bg-gray-400" />
                <span className="text-xs ml-2 text-gray-600">{mark.toFixed(1)}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 text-center">
          <p className="text-lg font-semibold text-gray-700">{volume} mL</p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 p-4">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calculator className="w-8 h-8 text-green-600" />
              <h1 className="text-3xl font-bold text-gray-800">CBDose</h1>
            </div>
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <History className="w-5 h-5" />
              Histórico
            </button>
          </div>
          <p className="text-gray-600 mt-2">Calculadora de Dose de CBD para uso médico</p>
        </div>

        {showHistory ? (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Histórico de Cálculos</h2>
            {calculations.length === 0 ? (
              <p className="text-gray-500 text-center py-8">Nenhum cálculo salvo ainda</p>
            ) : (
              <div className="space-y-4">
                {calculations.map((calc) => (
                  <div key={calc.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-gray-800">{calc.paciente}</p>
                        <p className="text-sm text-gray-600">Idade: {calc.idade} anos | {calc.tipo === 'adulto' ? 'Adulto' : 'Pediátrico'}</p>
                      </div>
                      <p className="text-sm text-gray-500">{calc.data}</p>
                    </div>
                    <div className="text-sm text-gray-700 mt-2">
                      <p>Volume: {calc.resultados.volumePorTomada} mL | Status: {calc.resultados.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={() => setShowHistory(false)}
              className="mt-4 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
            >
              Voltar
            </button>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-green-600" />
                Dados do Paciente
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nome</label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Nome do paciente"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Idade (anos)</label>
                  <input
                    type="number"
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Idade"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4 mb-6">
              <button
                onClick={() => setActiveTab('adulto')}
                className={`flex-1 py-3 px-6 rounded-lg font-semibold transition ${
                  activeTab === 'adulto'
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Adulto
              </button>
              <button
                onClick={() => setActiveTab('crianca')}
                className={`flex-1 py-3 px-6 rounded-lg font-semibold transition ${
                  activeTab === 'crianca'
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                Criança (Pediátrico)
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              {activeTab === 'adulto' ? (
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Cálculo Adulto</h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Dose Diária (mg)</label>
                      <select
                        value={doseDiaria}
                        onChange={(e) => setDoseDiaria(Number(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      >
                        {dosesDiarias.map(d => <option key={d} value={d}>{d} mg</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Concentração (mg/mL)</label>
                      <select
                        value={concentracaoAdulto}
                        onChange={(e) => setConcentracaoAdulto(Number(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      >
                        {concentracoes.map(c => <option key={c} value={c}>{c} mg/mL</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="flex justify-center items-center">
                      <Seringa volume={resultadoAdulto.volumePorTomada} />
                    </div>

                    <div className="space-y-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Dose por Tomada (12/12h)</p>
                        <p className="text-2xl font-bold text-gray-800">{resultadoAdulto.dosePorTomada} mg</p>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Volume por Tomada</p>
                        <p className="text-2xl font-bold text-gray-800">{resultadoAdulto.volumePorTomada} mL</p>
                      </div>

                      <div className={`p-4 rounded-lg ${
                        resultadoAdulto.status.includes('✅') ? 'bg-green-50' :
                        resultadoAdulto.status.includes('Abaixo') ? 'bg-yellow-50' : 'bg-red-50'
                      }`}>
                        <p className="text-sm font-medium flex items-center gap-2">
                          {resultadoAdulto.status.includes('✅') ? 
                            <CheckCircle className="w-5 h-5 text-green-600" /> : 
                            <AlertCircle className="w-5 h-5 text-yellow-600" />
                          }
                          Status
                        </p>
                        <p className="text-lg font-semibold">{resultadoAdulto.status}</p>
                        {resultadoAdulto.sugestao !== '—' && (
                          <p className="text-sm mt-1 text-gray-700">{resultadoAdulto.sugestao}</p>
                        )}
                      </div>

                      <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Duração do Frasco (30 mL)</p>
                        <p className="text-xl font-bold text-blue-800">{resultadoAdulto.diasFrasco} dias</p>
                      </div>

                      <div className="bg-purple-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Concentração Ideal para 30 dias</p>
                        <p className="text-xl font-bold text-purple-800">{resultadoAdulto.concentracaoIdeal} mg/mL</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-6">Cálculo Pediátrico</h2>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Peso (kg)</label>
                      <select
                        value={peso}
                        onChange={(e) => setPeso(Number(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      >
                        {pesos.map(p => <option key={p} value={p}>{p} kg</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Dose (mg/kg/dia)</label>
                      <select
                        value={dosePorKg}
                        onChange={(e) => setDosePorKg(Number(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      >
                        {dosesPorKg.map(d => <option key={d} value={d}>{d} mg/kg/dia</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Concentração (mg/mL)</label>
                      <select
                        value={concentracaoCrianca}
                        onChange={(e) => setConcentracaoCrianca(Number(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                      >
                        {concentracoes.map(c => <option key={c} value={c}>{c} mg/mL</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="flex justify-center items-center">
                      <Seringa volume={resultadoCrianca.volumePorTomada} />
                    </div>

                    <div className="space-y-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Dose Diária Total</p>
                        <p className="text-2xl font-bold text-gray-800">{resultadoCrianca.doseDiariaTotal} mg</p>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Dose por Tomada (12/12h)</p>
                        <p className="text-2xl font-bold text-gray-800">{resultadoCrianca.dosePorTomada} mg</p>
                        <p className="text-sm text-gray-500">Visual: {resultadoCrianca.doseVisual} mg</p>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Volume por Tomada</p>
                        <p className="text-2xl font-bold text-gray-800">{resultadoCrianca.volumePorTomada} mL</p>
                      </div>

                      <div className={`p-4 rounded-lg ${
                        resultadoCrianca.status.includes('✅') ? 'bg-green-50' :
                        resultadoCrianca.status.includes('Abaixo') ? 'bg-yellow-50' : 'bg-red-50'
                      }`}>
                        <p className="text-sm font-medium flex items-center gap-2">
                          {resultadoCrianca.status.includes('✅') ? 
                            <CheckCircle className="w-5 h-5 text-green-600" /> : 
                            <AlertCircle className="w-5 h-5 text-yellow-600" />
                          }
                          Status
                        </p>
                        <p className="text-lg font-semibold">{resultadoCrianca.status}</p>
                      </div>

                      <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Duração do Frasco (30 mL)</p>
                        <p className="text-xl font-bold text-blue-800">{resultadoCrianca.diasFrasco} dias</p>
                      </div>

                      <div className="bg-purple-50 p-4 rounded-lg">
                        <p className="text-sm text-gray-600">Concentração Ideal para 30 dias</p>
                        <p className="text-xl font-bold text-purple-800">{resultadoCrianca.concentracaoIdeal} mg/mL</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-4 mt-6">
                <button
                  onClick={salvarCalculo}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
                >
                  <Calendar className="w-5 h-5" />
                  Salvar no Histórico
                </button>
                <button
                  onClick={exportarPDF}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
                >
                  <Download className="w-5 h-5" />
                  Exportar Resultado
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6 mt-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Tabela de Referência - Frascos</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-2 text-left">Frasco</th>
                      <th className="px-4 py-2 text-left">Concentração (mg/mL)</th>
                      <th className="px-4 py-2 text-left">Volume (mL)</th>
                      <th className="px-4 py-2 text-left">Conteúdo Total (mg)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t"><td className="px-4 py-2">A</td><td className="px-4 py-2">20</td><td className="px-4 py-2">30</td><td className="px-4 py-2">600</td></tr>
                    <tr className="border-t"><td className="px-4 py-2">B</td><td className="px-4 py-2">50</td><td className="px-4 py-2">30</td><td className="px-4 py-2">1500</td></tr>
                    <tr className="border-t"><td className="px-4 py-2">C</td><td className="px-4 py-2">100</td><td className="px-4 py-2">30</td><td className="px-4 py-2">3000</td></tr>
                    <tr className="border-t"><td className="px-4 py-2">D</td><td className="px-4 py-2">200</td><td className="px-4 py-2">30</td><td className="px-4 py-2">6000</td></tr>
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-gray-600 mt-4">
                <strong>Faixa segura:</strong> 0,50 a 3,00 mL por tomada
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CBDoseApp;