'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import Papa from 'papaparse'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Upload, FileJson, Download, RefreshCw } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface CsvDataItem {
  original_file_path?: string;
  thumb_file_path?: string;
  dalle_prompt?: string;
  [key: string]: string | undefined;
}


export default function FileUploader() {
  const [csvData, setCsvData] = useState<CsvDataItem[] | null>(null)
  const [jsonData, setJsonData] = useState<Record<string, unknown> | null>(null);
  const [fileName, setFileName] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [isConverting, setIsConverting] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setError(null)

    if (acceptedFiles.length === 0) {
      return
    }

    const file = acceptedFiles[0]

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please upload a CSV file')
      return
    }

    setFileName(file.name.replace('.csv', ''))

    Papa.parse<CsvDataItem>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          setError(`Error parsing CSV: ${results.errors[0].message}`)
          return
        }
        setCsvData(results.data)
        setJsonData(null)
      },
      error: (error) => {
        setError(`Error parsing CSV: ${error.message}`)
      },
    })
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
  })
  const convertToJson = async () => {
    if (!csvData) return;
    setIsConverting(true);
  
    try {
      const updatedJsonData = csvData.map((item: CsvDataItem) => {
        const {
          original_file_path: _original_file_path,
          thumb_file_path: _thumb_file_path,
          dalle_prompt,
          status: _status, 
          extraction_prompt,
          format_extraction_prompt,
          img_gen_model,
          img_gen_prompt,
          ...rest
        } = item;
  
        const combinedExtractionPrompt = [extraction_prompt, format_extraction_prompt].filter(Boolean).join(' ');
  
        return {
          ...rest,
          extraction_prompt: combinedExtractionPrompt,
          ...(img_gen_model && img_gen_model.trim() !== '' ? { img_gen_model } : {}),
          ...(img_gen_prompt && img_gen_prompt.trim() !== ''
            ? { img_gen_prompt }
            : dalle_prompt && dalle_prompt.trim() !== ''
            ? { img_gen_prompt: dalle_prompt }
            : {}),
          original_file: undefined,
          thumb_file: undefined,
        };
      });
  
      setJsonData({personas: updatedJsonData});
    } catch (error) {
      console.error("Error converting files:", error);
      setError("Error converting files to JSON.");
    } finally {
      setIsConverting(false);
    }
  };
  const downloadJson = () => {
    if (!jsonData) return

    const dataStr = JSON.stringify(jsonData, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)

    const link = document.createElement('a')
    link.href = url
    link.download = `${fileName || 'converted'}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const resetAll = () => {
    setCsvData(null)
    setJsonData(null)
    setFileName('')
    setError(null)
  }
  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!csvData ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-primary bg-primary/5'
              : 'border-muted-foreground/25 hover:border-primary/50'
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-4">
            <Upload className="h-10 w-10 text-muted-foreground" />
            <div>
              <p className="font-medium">
                {isDragActive
                  ? 'Drop the CSV file here'
                  : 'Drag & drop your CSV file here'}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                or click to browse files
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <Tabs defaultValue="csv" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="csv">CSV Data</TabsTrigger>
              <TabsTrigger value="json" disabled={!jsonData}>
                JSON Result
              </TabsTrigger>
            </TabsList>
            <TabsContent value="csv" className="mt-4">
              <div className="border rounded-lg overflow-auto max-h-[400px]">
                <table className="min-w-full divide-y divide-gray-200 table-fixed">
                  <thead className="bg-gray-100 sticky top-0 z-10">
                    <tr>
                      {Object.keys(csvData[0]).map((header, i) => (
                        <th
                          key={i}
                          className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider whitespace-nowrap overflow-hidden text-ellipsis"
                          style={{ width: `${100 / Object.keys(csvData[0]).length}%` }}
                        >
                          {header.replace(/_/g, ' ')}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {csvData.slice(0, 5).map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50 transition-colors">
                        {Object.values(row).map((cell: string | undefined, j) => (
                          <td
                            key={j}
                            className="px-4 py-3 text-sm text-gray-700 overflow-hidden text-ellipsis"
                          >
                            <div className="line-clamp-5 whitespace-pre-wrap">
                              {cell ?? ''}
                            </div>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {csvData && csvData.length > 5 && (
                <p className="text-xs text-muted-foreground mt-2 text-right">
                  Showing 5 of {csvData.length} rows
                </p>
              )}
            </TabsContent>
            <TabsContent value="json" className="mt-4">
              <div className="border rounded-lg overflow-auto max-h-[400px] bg-gray-50 p-4">
                {jsonData && Array.isArray(jsonData.personas) ? (
                  jsonData.personas.slice(0, 3).map((item, index) => (
                    <div key={index} className="mb-4">
                      <pre className="block bg-white rounded-md shadow-sm p-3 overflow-auto text-sm text-gray-700 whitespace-pre-wrap">
                        {JSON.stringify(item, null, 2)}
                      </pre>
                    </div>
                  ))
                ) : (
                  <span className="text-sm text-gray-500">No JSON data yet</span>
                )}
              </div>
              {jsonData && Array.isArray(jsonData.personas) && jsonData.personas.length > 3 && (
                <p className="text-xs text-muted-foreground mt-2 text-right">
                  Showing 3 of {jsonData.personas.length} items
                </p>
              )}
            </TabsContent>
          </Tabs>

          <div className="flex flex-wrap gap-3">
            {!jsonData ? (
              <Button
                onClick={convertToJson}
                className="flex-1"
                disabled={isConverting}
              >
                {isConverting ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Converting...
                  </>
                ) : (
                  <>
                    <FileJson className="mr-2 h-4 w-4" />
                    Convert to JSON
                  </>
                )}
              </Button>
            ) : (
              <Button onClick={downloadJson} className="flex-1">
                <Download className="mr-2 h-4 w-4" />
                Download JSON
              </Button>
            )}
            <Button variant="outline" onClick={resetAll}>
              Upload Another File
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
