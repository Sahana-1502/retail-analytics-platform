
import React from 'react';
import { PYSPARK_CODE, ML_CLASS_CODE, SQL_QUERIES } from '../constants';

const CodeShowcase: React.FC = () => {
  return (
    <div className="space-y-12">
      <section>
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900">1. Data Processing Pipeline (PySpark)</h2>
          <p className="text-gray-600">Scaling retail transaction processing for enterprise workloads.</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-6 overflow-x-auto">
          <pre className="text-sm text-blue-400 font-mono">
            {PYSPARK_CODE}
          </pre>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900">2. Predictive Modeling Class (Python)</h2>
          <p className="text-gray-600">Modular approach to Customer Segmentation and Time-Series Forecasting.</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-6 overflow-x-auto">
          <pre className="text-sm text-green-400 font-mono">
            {ML_CLASS_CODE}
          </pre>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900">3. Strategic SQL Analytics</h2>
          <p className="text-gray-600">Complex queries designed for Canadian Tire's business intelligence needs.</p>
        </div>
        <div className="grid grid-cols-1 gap-6">
          {SQL_QUERIES.map((item, idx) => (
            <div key={idx} className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <div className="px-6 py-4 bg-gray-50 border-bottom border-gray-200">
                <h4 className="font-bold text-gray-800">{item.title}</h4>
                <p className="text-sm text-gray-500">{item.description}</p>
              </div>
              <div className="p-6 bg-gray-900">
                <pre className="text-sm text-orange-300 font-mono whitespace-pre-wrap">
                  {item.query}
                </pre>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default CodeShowcase;
