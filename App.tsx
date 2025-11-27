import React, { useState } from 'react';
import { UploadCloud, FileText, XCircle, CheckCircle, BarChart3, Loader2 } from 'lucide-react';
import { uploadAndAnalyzeCsv } from './services/apiService';
import { AnalysisResponse } from './types';
import { Dashboard } from './components/Dashboard';

enum AppState {
  IDLE,
  UPLOADING,
  SUCCESS,
  ERROR
}

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [analysisData, setAnalysisData] = useState<AnalysisResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const file = event.target.files[0];
      
      // Validação básica
      if (file.type !== "text/csv" && !file.name.endsWith('.csv')) {
        setAppState(AppState.ERROR);
        setErrorMessage("Por favor, selecione um arquivo CSV válido.");
        return;
      }

      setFileName(file.name);
      setAppState(AppState.UPLOADING);
      setErrorMessage(null);

      try {
        const data = await uploadAndAnalyzeCsv(file);
        setAnalysisData(data);
        setAppState(AppState.SUCCESS);
      } catch (error: any) {
        setAppState(AppState.ERROR);
        setErrorMessage(error.message || "Ocorreu um erro inesperado durante a análise.");
      }
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setAnalysisData(null);
    setFileName("");
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-20">
      {/* Cabeçalho */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700">
              Insights de Dados JMeter
            </h1>
          </div>
          {appState === AppState.SUCCESS && (
             <button 
             onClick={handleReset}
             className="text-sm font-medium text-gray-500 hover:text-blue-600 transition flex items-center space-x-1"
           >
             <UploadCloud className="w-4 h-4" />
             <span>Nova Análise</span>
           </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Seção de Introdução (apenas mostra quando ocioso ou com erro) */}
        {(appState === AppState.IDLE || appState === AppState.ERROR) && (
          <div className="max-w-2xl mx-auto text-center mb-12 mt-8">
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
              Visualize seus Testes de Performance
            </h2>
            <p className="text-lg text-gray-600 mb-8">
              Envie seus resultados CSV do JMeter para gerar automaticamente modelos de regressão linear, 
              detectar tendências e prever o comportamento futuro do sistema usando nosso backend com IA.
            </p>
            
            {/* Área de Upload */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-200"></div>
              <div className="relative bg-white rounded-xl shadow-xl p-8 border-2 border-dashed border-gray-300 hover:border-blue-500 transition-colors cursor-pointer flex flex-col items-center justify-center min-h-[250px]">
                <input 
                  type="file" 
                  accept=".csv"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="bg-blue-50 p-4 rounded-full mb-4 group-hover:bg-blue-100 transition">
                  <UploadCloud className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  Clique para enviar o CSV
                </h3>
                <p className="text-gray-500 text-sm max-w-xs mx-auto">
                  Arraste e solte ou procure seu arquivo de saída do JMeter. 
                  Colunas obrigatórias: <code className="bg-gray-100 px-1 rounded text-xs">timeStamp</code>, <code className="bg-gray-100 px-1 rounded text-xs">elapsed</code>
                </p>
              </div>
            </div>
            
            {/* Mensagem de Erro */}
            {appState === AppState.ERROR && (
              <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center justify-center space-x-2 text-red-700 animate-pulse">
                <XCircle className="w-5 h-5" />
                <span>{errorMessage}</span>
              </div>
            )}
          </div>
        )}

        {/* Estado de Carregamento */}
        {appState === AppState.UPLOADING && (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
            </div>
            <h3 className="mt-6 text-xl font-semibold text-gray-800">Processando Dados...</h3>
            <p className="text-gray-500 mt-2">Enviando {fileName} e executando análise de regressão</p>
          </div>
        )}

        {/* Dashboard de Resultados */}
        {appState === AppState.SUCCESS && analysisData && (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-green-800">
                <CheckCircle className="w-5 h-5" />
                <span className="font-medium">Análise Completa para: {fileName}</span>
              </div>
              <span className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded-full uppercase tracking-wider font-bold">
                Sucesso
              </span>
            </div>
            
            <Dashboard data={analysisData} />
          </div>
        )}

      </main>
    </div>
  );
};

export default App;