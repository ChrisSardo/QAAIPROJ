import React, { useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  AreaChart, Area, ComposedChart, ReferenceLine 
} from 'recharts';
import { Activity, TrendingUp, AlertCircle, Calculator } from 'lucide-react';
import { AnalysisResponse, ChartDataPoint } from '../types';
import { StatsCard } from './StatsCard';

interface DashboardProps {
  data: AnalysisResponse;
}

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  
  // Transforma os arrays planos da API em um array de objetos para o Recharts
  const chartData = useMemo(() => {
    const points: ChartDataPoint[] = [];
    
    // Processa dados históricos
    data.series.tempo_s.forEach((t, i) => {
      points.push({
        time: parseFloat(t.toFixed(2)),
        real: data.series.real[i],
        predicted: data.series.predito[i],
        error: data.series.erro[i],
        isFuture: false
      });
    });

    // Processa projeções futuras
    // Conecta o último ponto histórico ao primeiro ponto futuro para continuidade se desejado,
    // ou apenas anexa. Aqui nós anexamos.
    data.series.future_t.forEach((t, i) => {
      points.push({
        time: parseFloat(t.toFixed(2)),
        // Mapeamos a previsão futura para 'predicted' ou uma chave 'future' separada dependendo de como queremos estilizar
        future: data.series.future_pred[i], 
        isFuture: true
      });
    });

    return points;
  }, [data]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Cards de KPI */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard 
          title="Score R²" 
          value={data.metricas.r2.toFixed(4)} 
          icon={Activity} 
          colorClass="bg-blue-500"
          description="Qualidade do ajuste (mais próximo de 1 é melhor)"
        />
        <StatsCard 
          title="RMSE" 
          value={`${data.metricas.rmse.toFixed(2)} ms`} 
          icon={AlertCircle} 
          colorClass="bg-red-500"
          description="Erro Quadrático Médio"
        />
        <StatsCard 
          title="Coeficiente (Inclinação)" 
          value={data.modelo.coeficiente.toFixed(4)} 
          icon={TrendingUp} 
          colorClass="bg-green-500"
          description="Aumento de latência por segundo"
        />
        <StatsCard 
          title="Intercepto" 
          value={data.modelo.intercepto.toFixed(2)} 
          icon={Calculator} 
          colorClass="bg-purple-500"
          description="Latência base em t=0"
        />
      </div>

      {/* Gráfico Principal: Real vs Previsto vs Futuro */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Regressão de Performance e Previsão</h3>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
              <XAxis 
                dataKey="time" 
                label={{ value: 'Tempo (s)', position: 'insideBottomRight', offset: -5 }} 
                tick={{fontSize: 12}}
              />
              <YAxis 
                label={{ value: 'Tempo de Resposta (ms)', angle: -90, position: 'insideLeft' }} 
                tick={{fontSize: 12}}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                formatter={(value: number) => [value.toFixed(2) + ' ms', '']}
              />
              <Legend verticalAlign="top" height={36}/>
              
              {/* Pontos de Dados Reais */}
              <Line 
                name="Latência Real"
                type="monotone" 
                dataKey="real" 
                stroke="#3b82f6" 
                strokeWidth={1.5}
                dot={{ r: 2, fill: '#3b82f6' }} 
                activeDot={{ r: 6 }}
              />
              
              {/* Linha de Regressão (Histórico) */}
              <Line 
                name="Tendência (Ajuste)"
                type="monotone" 
                dataKey="predicted" 
                stroke="#10b981" 
                strokeWidth={2}
                dot={false}
              />

              {/* Projeção Futura */}
              <Line 
                name="Projeção Futura (+300s)"
                type="monotone" 
                dataKey="future" 
                stroke="#f59e0b" 
                strokeDasharray="5 5"
                strokeWidth={2}
                dot={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gráfico de Resíduos */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Resíduos (Distribuição de Erro)</h3>
        <p className="text-sm text-gray-500 mb-4">Diferença entre os valores reais e previstos ao longo do tempo.</p>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorError" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb"/>
              <XAxis dataKey="time" hide />
              <YAxis label={{ value: 'Erro (ms)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value: number) => [value.toFixed(2), 'Desvio']} />
              <ReferenceLine y={0} stroke="#000" />
              <Area 
                type="monotone" 
                dataKey="error" 
                stroke="#ef4444" 
                fillOpacity={1} 
                fill="url(#colorError)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};