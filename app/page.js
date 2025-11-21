"use client";
import { useState, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';

export default function Home() {
  const [modelo, setModelo] = useState(null);
  const [celsius, setCelsius] = useState('');
  const [resultado, setResultado] = useState(null);
  const [estadoCarga, setEstadoCarga] = useState('Cargando IA...');
  const [cargando, setCargando] = useState(false);

  // 1. Cargar el modelo al iniciar la página
  useEffect(() => {
    async function cargarModelo() {
      try {
        setEstadoCarga('Cargando modelo de IA...');
        
        // IMPORTANTE: Verifica la ruta de tu modelo
        // El modelo debe estar en: public/model/model.json
        const model = await tf.loadLayersModel('/model/model.json');
        
        setModelo(model);
        setEstadoCarga('IA Lista para usar 🚀');
        console.log("✅ Modelo cargado correctamente");
      } catch (error) {
        console.error("❌ Error cargando el modelo:", error);
        setEstadoCarga('Error al cargar la IA. Verifica la consola.');
      }
    }
    cargarModelo();
  }, []);

  // 2. Función para convertir
  const convertir = async () => {
    if (!modelo || celsius === '') return;
    
    setCargando(true);
    try {
      // Validar entrada
      const valorEntrada = parseFloat(celsius);
      if (isNaN(valorEntrada)) {
        alert('Por favor ingresa un número válido');
        return;
      }

      // a. Convertir entrada a Tensor
      const inputTensor = tf.tensor2d([[valorEntrada]]);
      
      // b. Realizar la predicción
      const prediccionTensor = modelo.predict(inputTensor);
      
      // c. Obtener el valor del tensor
      const valores = await prediccionTensor.data();
      
      // d. Actualizar estado
      setResultado(valores[0]);
      
      // e. Limpiar memoria de tensores
      tf.dispose([inputTensor, prediccionTensor]);
      
    } catch (err) {
      console.error("❌ Error en la predicción:", err);
      setResultado(null);
    } finally {
      setCargando(false);
    }
  };

  // Manejar tecla Enter
  const manejarKeyPress = (e) => {
    if (e.key === 'Enter') {
      convertir();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-black text-white flex flex-col items-center justify-center p-4">
      <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-md border border-gray-700">
       
        <h1 className="text-4xl font-bold mb-2 text-center bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          Conversor Neuronal
        </h1>
        <p className="text-sm text-gray-400 mb-8 text-center">
          Modelo de Deep Learning corriendo en tu navegador
        </p>

        {/* Indicador de Estado */}
        <div className={`text-center mb-6 px-4 py-2 rounded-full ${
          estadoCarga.includes('Lista') 
            ? 'bg-green-900 text-green-300' 
            : estadoCarga.includes('Error')
            ? 'bg-red-900 text-red-300'
            : 'bg-blue-900 text-blue-300'
        }`}>
          {estadoCarga}
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-gray-300 mb-2 text-sm font-medium">
              Grados Celsius
            </label>
            <input
              type="number"
              value={celsius}
              onChange={(e) => setCelsius(e.target.value)}
              onKeyPress={manejarKeyPress}
              placeholder="Ej: 100, 0, -40..."
              className="w-full p-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              disabled={!modelo || cargando}
            />
          </div>

          <button
            onClick={convertir}
            disabled={!modelo || celsius === '' || cargando}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100"
          >
            {cargando ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Convirtiendo...
              </div>
            ) : (
              'Convertir a Fahrenheit'
            )}
          </button>

          {resultado !== null && (
            <div className="mt-6 text-center p-6 bg-gray-900 rounded-xl border border-gray-600 animate-fade-in">
              <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">
                Predicción de la IA
              </p>
              <p className="text-5xl font-bold bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">
                {resultado.toFixed(2)} °F
              </p>
              {/* Mostrar valor real para comparar */}
              <p className="text-gray-500 text-sm mt-3">
                Valor real: {(parseFloat(celsius) * 9/5 + 32).toFixed(2)} °F
              </p>
            </div>
          )}
        </div>

        {/* Información adicional */}
        <div className="mt-6 pt-4 border-t border-gray-700">
          <p className="text-xs text-gray-500 text-center">
            Asegúrate de tener los archivos del modelo en public/model/
          </p>
        </div>
      </div>

      {/* Estilos para animación */}
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}