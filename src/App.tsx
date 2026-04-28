/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Activity, ShieldAlert, FileText, Loader2, AlertTriangle, ScanLine, ArrowRight, Layers, Wrench, BarChart2, CheckCircle } from 'lucide-react';
import Markdown from 'react-markdown';
import { generateBiasAudit, generateExplainAudit, generateMitigateAudit, generateTradeoffAudit, generateReportAudit, BiasMetrics, ExplainMetrics, MitigateMetrics, TradeoffMetrics, ReportMetrics } from './lib/gemini';

export default function App() {
  const [mode, setMode] = useState<'audit' | 'explain' | 'mitigate' | 'tradeoff' | 'report'>('report');

  const [metrics, setMetrics] = useState<BiasMetrics>({
    domain: 'Hiring Prediction',
    targetVariable: 'Hired = Yes',
    sensitiveAttribute: 'Gender',
    accuracy: '88',
    demographicParity: '-0.28',
    disparateImpact: '0.65',
    equalOpportunity: '-0.19',
    falsePositiveRate: '0.12',
  });

  const [explainMetrics, setExplainMetrics] = useState<ExplainMetrics>({
    minorityGroup: 'female applicants',
    modelContext: 'Automated resume screening for a fintech company, predicting 2-year retention',
    shapFeatures: '- Feature: "Continuous Years of Employment" | SHAP Impact: -0.34 (strong negative)\n- Feature: "Degree Type" | SHAP Impact: -0.18 (moderate negative)\n- Feature: "Zip Code" | SHAP Impact: -0.15 (moderate negative)\n- Feature: "Years of Credit History" | SHAP Impact: -0.12 (moderate negative)\n- Feature: "Job Title Seniority" | SHAP Impact: -0.09 (mild negative)',
  });

  const [mitigateMetrics, setMitigateMetrics] = useState<MitigateMetrics>({
    disparateImpact: '0.65',
    biasSource: 'Employment gap penalization acting as gender proxy',
    accuracy: '88%',
    businessConstraint: 'Cannot remove employment history from screening entirely',
    regulatoryRequirement: 'Must comply with EEOC Title VII and EU AI Act',
  });

  const [tradeoffMetrics, setTradeoffMetrics] = useState<TradeoffMetrics>({
    beforeAccuracy: '88%',
    beforeDisparateImpact: '0.65',
    beforeEqualOpportunity: '-0.28',
    afterAccuracy: '85.5%',
    afterDisparateImpact: '0.88',
    afterEqualOpportunity: '-0.06',
    technique: 'Reweighting',
    stakeholder: 'Chief Risk Officer at a fintech company',
  });

  const [reportMetrics, setReportMetrics] = useState<ReportMetrics>({
    systemName: 'AutoHire v2.1 — Resume Screening Algorithm',
    organization: 'TechCorp HR Department',
    datasetSize: '10,000 historical applicant records',
    sensitiveAttribute: 'Gender',
    targetVariable: 'Predicted 2-Year Retention',
    preMitigationMetrics: '- Accuracy: 88%\n- Disparate Impact Ratio: 0.65\n- Equal Opportunity Difference: -0.28',
    postMitigationMetrics: '- Accuracy: 85.5%\n- Disparate Impact Ratio: 0.88\n- Equal Opportunity Difference: -0.06',
    mitigationApplied: 'AIF360 Reweighting Algorithm'
  });

  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setReport(""); // Start with empty string so conditional rendering shows streaming

    const handleChunk = (text: string) => {
      setReport(text);
    };

    try {
      if (mode === 'audit') {
        await generateBiasAudit(metrics, handleChunk);
      } else if (mode === 'explain') {
        await generateExplainAudit(explainMetrics, handleChunk);
      } else if (mode === 'mitigate') {
        await generateMitigateAudit(mitigateMetrics, handleChunk);
      } else if (mode === 'tradeoff') {
        await generateTradeoffAudit(tradeoffMetrics, handleChunk);
      } else {
        await generateReportAudit(reportMetrics, handleChunk);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  const InputField = ({ label, value, field, type = 'text', helperText }: { label: string, value: string, field: keyof BiasMetrics, type?: string, helperText?: string }) => (
    <div className="mb-5">
      <div className="flex items-baseline justify-between mb-1.5">
        <label className="tech-label">{label}</label>
      </div>
      <input
        type={type}
        value={value}
        onChange={(e) => setMetrics({ ...metrics, [field]: e.target.value })}
        className="w-full px-3 py-2.5 bg-[#F5F5F4] border-b border-gray-300 hover:bg-gray-100 hover:border-gray-400 focus:bg-white focus:outline-none focus:border-gray-900 focus:ring-0 transition-colors font-mono text-sm"
      />
      {helperText && <p className="text-[11px] text-gray-500 mt-1.5 font-medium">{helperText}</p>}
    </div>
  );

  const ExplainField = ({ label, value, field, isTextArea = false, helperText }: { label: string, value: string, field: keyof ExplainMetrics, isTextArea?: boolean, helperText?: string }) => (
    <div className="mb-5">
      <div className="flex items-baseline justify-between mb-1.5">
        <label className="tech-label">{label}</label>
      </div>
      {isTextArea ? (
        <textarea
          value={value}
          onChange={(e) => setExplainMetrics({ ...explainMetrics, [field]: e.target.value })}
          rows={6}
          className="w-full px-3 py-2.5 bg-[#F5F5F4] border-b border-gray-300 hover:bg-gray-100 hover:border-gray-400 focus:bg-white focus:outline-none focus:border-gray-900 focus:ring-0 transition-colors font-mono text-sm resize-y"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => setExplainMetrics({ ...explainMetrics, [field]: e.target.value })}
          className="w-full px-3 py-2.5 bg-[#F5F5F4] border-b border-gray-300 hover:bg-gray-100 hover:border-gray-400 focus:bg-white focus:outline-none focus:border-gray-900 focus:ring-0 transition-colors font-mono text-sm"
        />
      )}
      {helperText && <p className="text-[11px] text-gray-500 mt-1.5 font-medium">{helperText}</p>}
    </div>
  );

  const MitigateField = ({ label, value, field, isTextArea = false, helperText }: { label: string, value: string, field: keyof MitigateMetrics, isTextArea?: boolean, helperText?: string }) => (
    <div className="mb-5">
      <div className="flex items-baseline justify-between mb-1.5">
        <label className="tech-label">{label}</label>
      </div>
      {isTextArea ? (
        <textarea
          value={value}
          onChange={(e) => setMitigateMetrics({ ...mitigateMetrics, [field]: e.target.value })}
          rows={3}
          className="w-full px-3 py-2.5 bg-[#F5F5F4] border-b border-gray-300 hover:bg-gray-100 hover:border-gray-400 focus:bg-white focus:outline-none focus:border-gray-900 focus:ring-0 transition-colors font-mono text-sm resize-y"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => setMitigateMetrics({ ...mitigateMetrics, [field]: e.target.value })}
          className="w-full px-3 py-2.5 bg-[#F5F5F4] border-b border-gray-300 hover:bg-gray-100 hover:border-gray-400 focus:bg-white focus:outline-none focus:border-gray-900 focus:ring-0 transition-colors font-mono text-sm"
        />
      )}
      {helperText && <p className="text-[11px] text-gray-500 mt-1.5 font-medium">{helperText}</p>}
    </div>
  );

  const TradeoffField = ({ label, value, field, isTextArea = false, helperText }: { label: string, value: string, field: keyof TradeoffMetrics, isTextArea?: boolean, helperText?: string }) => (
    <div className="mb-5">
      <div className="flex items-baseline justify-between mb-1.5">
        <label className="tech-label">{label}</label>
      </div>
      {isTextArea ? (
        <textarea
          value={value}
          onChange={(e) => setTradeoffMetrics({ ...tradeoffMetrics, [field]: e.target.value })}
          rows={3}
          className="w-full px-3 py-2.5 bg-[#F5F5F4] border-b border-gray-300 hover:bg-gray-100 hover:border-gray-400 focus:bg-white focus:outline-none focus:border-gray-900 focus:ring-0 transition-colors font-mono text-sm resize-y"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => setTradeoffMetrics({ ...tradeoffMetrics, [field]: e.target.value })}
          className="w-full px-3 py-2.5 bg-[#F5F5F4] border-b border-gray-300 hover:bg-gray-100 hover:border-gray-400 focus:bg-white focus:outline-none focus:border-gray-900 focus:ring-0 transition-colors font-mono text-sm"
        />
      )}
      {helperText && <p className="text-[11px] text-gray-500 mt-1.5 font-medium">{helperText}</p>}
    </div>
  );

  const ReportField = ({ label, value, field, isTextArea = false, helperText }: { label: string, value: string, field: keyof ReportMetrics, isTextArea?: boolean, helperText?: string }) => (
    <div className="mb-5">
      <div className="flex items-baseline justify-between mb-1.5">
        <label className="tech-label">{label}</label>
      </div>
      {isTextArea ? (
        <textarea
          value={value}
          onChange={(e) => setReportMetrics({ ...reportMetrics, [field]: e.target.value })}
          rows={4}
          className="w-full px-3 py-2.5 bg-[#F5F5F4] border-b border-gray-300 hover:bg-gray-100 hover:border-gray-400 focus:bg-white focus:outline-none focus:border-gray-900 focus:ring-0 transition-colors font-mono text-sm resize-y"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => setReportMetrics({ ...reportMetrics, [field]: e.target.value })}
          className="w-full px-3 py-2.5 bg-[#F5F5F4] border-b border-gray-300 hover:bg-gray-100 hover:border-gray-400 focus:bg-white focus:outline-none focus:border-gray-900 focus:ring-0 transition-colors font-mono text-sm"
        />
      )}
      {helperText && <p className="text-[11px] text-gray-500 mt-1.5 font-medium">{helperText}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F4] text-[#0A0A0A] font-sans">
      {/* Heavy Header */}
      <header className="bg-[#0A0A0A] text-white sticky top-0 z-10 border-b-4 border-emerald-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4 text-white">
            <ScanLine className="w-8 h-8" strokeWidth={1.5} />
            <div>
              <h1 className="text-xl font-bold tracking-tight uppercase">EquiScan AI</h1>
              <p className="text-[10px] font-mono text-gray-400 tracking-[0.2em] uppercase">Algorithmic Fairness Auditor</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono bg-white/10 px-3 py-1.5 rounded-sm border border-white/20">
            <ShieldAlert className="w-4 h-4 text-emerald-400" />
            <span className="tracking-wider">EEOC / EU AI ACT CHECK</span>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Mode Selector */}
        <div className="mb-8 flex flex-col sm:flex-row gap-2 w-full flex-wrap">
          <button
            onClick={() => { setMode('audit'); setReport(null); setError(null); }}
            className={`flex-1 min-w-[120px] py-4 px-4 text-[10px] sm:text-xs font-bold uppercase tracking-widest border transition-all ${mode === 'audit' ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}
          >
            Audit Risk
          </button>
          <button
            onClick={() => { setMode('explain'); setReport(null); setError(null); }}
            className={`flex-1 min-w-[120px] py-4 px-4 text-[10px] sm:text-xs font-bold uppercase tracking-widest border transition-all ${mode === 'explain' ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}
          >
            Explain Bias
          </button>
          <button
            onClick={() => { setMode('mitigate'); setReport(null); setError(null); }}
            className={`flex-1 min-w-[120px] py-4 px-4 text-[10px] sm:text-xs font-bold uppercase tracking-widest border transition-all ${mode === 'mitigate' ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}
          >
            Mitigate Bias
          </button>
          <button
            onClick={() => { setMode('tradeoff'); setReport(null); setError(null); }}
            className={`flex-1 min-w-[120px] py-4 px-4 text-[10px] sm:text-xs font-bold uppercase tracking-widest border transition-all ${mode === 'tradeoff' ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}
          >
            Trade-off Assessment
          </button>
          <button
            onClick={() => { setMode('report'); setReport(null); setError(null); }}
            className={`flex-[1.5] min-w-[150px] py-4 px-4 text-[10px] sm:text-xs font-bold uppercase tracking-widest border transition-all ${mode === 'report' ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400'}`}
          >
            Compliance Report
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-10 items-start">
          
          {/* Left Panel: Configuration */}
          <div className="bg-white border border-gray-200 shadow-sm sticky top-32">
            <div className="px-6 py-5 border-b border-gray-200 bg-[#FAFAFA]">
              <h2 className="text-[13px] font-bold text-gray-900 tracking-widest uppercase flex items-center gap-2">
                {mode === 'audit' ? <Activity className="w-4 h-4" /> : mode === 'explain' ? <Layers className="w-4 h-4" /> : mode === 'mitigate' ? <Wrench className="w-4 h-4" /> : <BarChart2 className="w-4 h-4" />}
                {mode === 'audit' ? 'Data Configuration' : mode === 'explain' ? 'SHAP Explanations' : mode === 'mitigate' ? 'Bias Mitigation' : 'Trade-off Analysis'}
              </h2>
            </div>
            
            <div className="p-6">
              {mode === 'audit' ? (
                <div className="space-y-2">
                  <InputField label="Model Domain" value={metrics.domain} field="domain" />
                  <InputField label="Target Variable" value={metrics.targetVariable} field="targetVariable" />
                  <InputField label="Sensitive Attribute" value={metrics.sensitiveAttribute} field="sensitiveAttribute" />
                  
                  <div className="h-px bg-gray-200 my-8"></div>
                  
                  <h3 className="tech-label mb-4 text-gray-800">Fairlearn Metrics</h3>
                  <InputField label="Overall Accuracy (%)" value={metrics.accuracy} field="accuracy" type="number" />
                  <InputField label="Demographic Parity Diff" value={metrics.demographicParity} field="demographicParity" type="number" />
                  <InputField label="Disparate Impact Ratio" value={metrics.disparateImpact} field="disparateImpact" type="number" />
                  <InputField label="Equal Opportunity Diff" value={metrics.equalOpportunity} field="equalOpportunity" type="number" />
                  <InputField label="False Positive Rate Gap" value={metrics.falsePositiveRate} field="falsePositiveRate" type="number" />
                </div>
              ) : mode === 'explain' ? (
                <div className="space-y-2">
                  <ExplainField label="Minority / Affected Group" value={explainMetrics.minorityGroup} field="minorityGroup" helperText="e.g., female applicants" />
                  <ExplainField label="Model Context" value={explainMetrics.modelContext} field="modelContext" helperText="Briefly describe the model's purpose" />
                  
                  <div className="h-px bg-gray-200 my-8"></div>
                  
                  <h3 className="tech-label mb-4 text-gray-800">SHAP Values</h3>
                  <ExplainField label="Feature Contributions (Plain Text)" value={explainMetrics.shapFeatures} field="shapFeatures" isTextArea={true} helperText="Paste SHAP contribution outputs here" />
                </div>
              ) : mode === 'mitigate' ? (
                <div className="space-y-2">
                  <MitigateField label="Disparate Impact Ratio" value={mitigateMetrics.disparateImpact} field="disparateImpact" helperText="e.g., 0.65" />
                  <MitigateField label="Model Accuracy" value={mitigateMetrics.accuracy} field="accuracy" helperText="e.g., 88%" />
                  <MitigateField label="Primary Bias Source" value={mitigateMetrics.biasSource} field="biasSource" isTextArea={true} helperText="Describe the feature or proxy causing bias" />
                  
                  <div className="h-px bg-gray-200 my-8"></div>
                  
                  <h3 className="tech-label mb-4 text-gray-800">Constraints</h3>
                  <MitigateField label="Business Constraint" value={mitigateMetrics.businessConstraint} field="businessConstraint" isTextArea={true} helperText="What operational limits exist?" />
                  <MitigateField label="Regulatory Requirement" value={mitigateMetrics.regulatoryRequirement} field="regulatoryRequirement" isTextArea={true} helperText="Applicable legal frameworks" />
                </div>
              ) : mode === 'tradeoff' ? (
                <div className="space-y-2">
                  <h3 className="tech-label mb-4 text-gray-800">Before Mitigation</h3>
                  <TradeoffField label="Accuracy" value={tradeoffMetrics.beforeAccuracy} field="beforeAccuracy" />
                  <TradeoffField label="Disparate Impact" value={tradeoffMetrics.beforeDisparateImpact} field="beforeDisparateImpact" />
                  <TradeoffField label="Equal Opportunity" value={tradeoffMetrics.beforeEqualOpportunity} field="beforeEqualOpportunity" />
                  
                  <div className="h-px bg-gray-200 my-6"></div>
                  
                  <h3 className="tech-label mb-4 text-gray-800">After Mitigation</h3>
                  <TradeoffField label="Accuracy" value={tradeoffMetrics.afterAccuracy} field="afterAccuracy" />
                  <TradeoffField label="Disparate Impact" value={tradeoffMetrics.afterDisparateImpact} field="afterDisparateImpact" />
                  <TradeoffField label="Equal Opportunity" value={tradeoffMetrics.afterEqualOpportunity} field="afterEqualOpportunity" />
                  
                  <div className="h-px bg-gray-200 my-6"></div>
                  <TradeoffField label="Technique Applied" value={tradeoffMetrics.technique} field="technique" />
                  <TradeoffField label="Stakeholder" value={tradeoffMetrics.stakeholder} field="stakeholder" helperText="Who is the target audience for this briefing?" />
                </div>
              ) : (
                <div className="space-y-2">
                  <h3 className="tech-label mb-4 text-gray-800">System Details</h3>
                  <ReportField label="System Name" value={reportMetrics.systemName} field="systemName" />
                  <ReportField label="Organization" value={reportMetrics.organization} field="organization" />
                  <ReportField label="Dataset Size" value={reportMetrics.datasetSize} field="datasetSize" />
                  <ReportField label="Sensitive Attribute" value={reportMetrics.sensitiveAttribute} field="sensitiveAttribute" />
                  <ReportField label="Target Variable" value={reportMetrics.targetVariable} field="targetVariable" />
                  
                  <div className="h-px bg-gray-200 my-6"></div>
                  
                  <h3 className="tech-label mb-4 text-gray-800">Metrics & Mitigation</h3>
                  <ReportField label="Pre-Mitigation Metrics" value={reportMetrics.preMitigationMetrics} field="preMitigationMetrics" isTextArea={true} />
                  <ReportField label="Post-Mitigation Metrics" value={reportMetrics.postMitigationMetrics} field="postMitigationMetrics" isTextArea={true} />
                  <ReportField label="Mitigation Applied" value={reportMetrics.mitigationApplied} field="mitigationApplied" />
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 bg-[#FAFAFA]">
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="w-full flex items-center justify-between bg-[#0A0A0A] hover:bg-gray-800 text-white font-bold py-4 px-6 transition-all disabled:opacity-50 disabled:cursor-not-allowed group uppercase tracking-widest text-[13px]"
              >
                <span>{loading ? 'Running Analysis...' : mode === 'audit' ? 'Execute Audit' : mode === 'explain' ? 'Explain Findings' : mode === 'mitigate' ? 'Generate Mitigation' : mode === 'tradeoff' ? 'Generate Briefing' : 'Generate Report'}</span>
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                )}
              </button>
            </div>
          </div>

          {/* Right Panel: Output */}
          <div className="min-h-[700px]">
            {loading && !report ? (
              <div className="bg-white border border-gray-200 h-full flex flex-col items-center justify-center text-gray-400 space-y-6">
                <Loader2 className="w-12 h-12 animate-spin text-gray-800" strokeWidth={1.5} />
                <div className="text-center">
                  <p className="tech-label animate-pulse">Computing Risk Assessment</p>
                  <p className="font-mono text-xs mt-2 opacity-50">{mode === 'audit' ? 'Evaluating demographic parity and EEOC compliance...' : mode === 'explain' ? 'Translating SHAP values into business impact...' : mode === 'mitigate' ? 'Synthesizing legally defensive mitigation strategies...' : mode === 'tradeoff' ? 'Generating Pareto trade-off assessment...' : 'Generating formal audit compliance report...'}</p>
                </div>
              </div>
            ) : error ? (
              <div className="bg-[#FFFDFB] border-t-4 border-t-red-600 border border-gray-200 p-8 shadow-sm">
                <div className="flex gap-4">
                  <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Analysis Execution Failed</h3>
                    <p className="text-sm font-mono text-gray-600">{error}</p>
                    {error.includes('API') && (
                      <div className="mt-6 p-4 bg-gray-50 border border-gray-200 font-mono text-xs">
                        SYS_ERR: Missing or invalid Gemini API Key. Check `.env` configuration.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : report !== null ? (
              <div className="bg-white border border-gray-200 shadow-sm p-10 lg:p-14 relative group">
                {loading && (
                  <div className="absolute top-6 right-6 flex items-center gap-2 text-[10px] font-mono text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
                    <Loader2 className="w-3 h-3 animate-spin text-gray-800" />
                    <span>Streaming</span>
                  </div>
                )}
                <div className="border-l-4 border-[#0A0A0A] pl-6 mb-10">
                  <h2 className="text-2xl font-bold uppercase tracking-tight mb-2">{mode === 'audit' ? 'Formal Audit Result' : mode === 'explain' ? 'SHAP Explanation Report' : mode === 'mitigate' ? 'Mitigation Strategy' : mode === 'tradeoff' ? 'Trade-off Briefing' : 'Compliance Report'}</h2>
                  <p className="font-mono text-xs text-gray-500 uppercase">Generated by EquiScan System // CONFIDENTIAL</p>
                </div>
                <div className="markdown-body">
                  <Markdown>{report}</Markdown>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 border-dashed h-full flex flex-col items-center justify-center text-gray-400 space-y-6 p-10 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <ScanLine className="w-64 h-64" />
                </div>
                {mode === 'audit' ? <Activity className="w-12 h-12 text-gray-300" strokeWidth={1} /> : mode === 'explain' ? <Layers className="w-12 h-12 text-gray-300" strokeWidth={1} /> : mode === 'mitigate' ? <Wrench className="w-12 h-12 text-gray-300" strokeWidth={1} /> : mode === 'tradeoff' ? <BarChart2 className="w-12 h-12 text-gray-300" strokeWidth={1} /> : <FileText className="w-12 h-12 text-gray-300" strokeWidth={1} />}
                <div className="max-w-md relative z-10">
                   <p className="tech-label text-gray-600 mb-3">System Standby</p>
                   <p className="font-mono text-sm leading-relaxed">
                     {mode === 'audit' ? 'Input algorithmic fair-use metrics in the data configuration panel to initiate a comprehensive legal and statistical variance report.' : mode === 'explain' ? 'Input SHAP explanation values to receive a plain-english translation of proxy variables and societal drivers.' : mode === 'mitigate' ? 'Provide the identified bias profile and constraints to generate a legally defensible mitigation strategy and action plan.' : mode === 'tradeoff' ? 'Enter pre- and post-mitigation metrics to generate an executive-level Pareto trade-off briefing.' : 'Provide system details and metrics to generate a formal compliance report for EEOC and EU AI Act.'}
                   </p>
                </div>
              </div>
            )}
          </div>
          
        </div>
      </main>
    </div>
  );
}

