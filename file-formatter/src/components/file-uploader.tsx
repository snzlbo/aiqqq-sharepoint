'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import Papa from 'papaparse'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Upload, FileJson, Download, RefreshCw } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function FileUploader() {
  const [csvData, setCsvData] = useState<any[] | null>(null)
  const [jsonData, setJsonData] = useState<any[] | null>(null)
  const [fileName, setFileName] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [isConverting, setIsConverting] = useState(false)

  async function fetchFileAsBase64(url: string): Promise<string> {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to fetch file: ${url}`);
      const blob = await response.blob();
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error(`Error fetching file ${url}:`, error);
      return ""; // Return empty string if error occurs
    }
  }
  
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

    Papa.parse(file, {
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
      const updatedJsonData = await Promise.all(
        csvData.map(async (item: any) => {
          const originalFileBase64 = item.original_file_path
            ? await fetchFileAsBase64(item.original_file_path)
            : "";
  
          const thumbFileBase64 = item.thumb_file_path
            ? await fetchFileAsBase64(item.thumb_file_path)
            : "";
  
          const {
            original_file_path: _original_file_path,
            thumb_file_path: _thumb_file_path,
            dalle_prompt: _dalle_prompt,
            ...rest
          } = item;
  
          return {
            ...rest,
            img_gen_prompt: item.dalle_prompt || "",
            group_id: null,
            original_file: originalFileBase64,
            thumb_file: thumbFileBase64,
          };
        })
      );
  
      setJsonData(updatedJsonData);
    } catch (error) {
      console.error("Error converting files:", error);
      setError("Error converting files to base64.");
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
              <div className="border rounded-lg p-4 max-h-60 overflow-auto">
                <pre className="text-sm whitespace-pre-wrap">
                  {csvData && csvData.length > 0 ? (
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead>
                        <tr>
                          {Object.keys(csvData[0]).map((header, i) => (
                            <th
                              key={i}
                              className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {csvData.slice(0, 5).map((row, i) => (
                          <tr key={i}>
                            {Object.values(row).map((cell: any, j) => (
                              <td key={j} className="px-3 py-2 text-xs">
                                {String(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p>No data available</p>
                  )}
                  {csvData && csvData.length > 5 && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Showing 5 of {csvData.length} rows
                    </p>
                  )}
                </pre>
              </div>
            </TabsContent>
            <TabsContent value="json" className="mt-4">
              <div className="border rounded-lg p-4 max-h-60 overflow-auto">
                <pre className="text-sm whitespace-pre-wrap">
                  {jsonData
                    ? JSON.stringify(jsonData.slice(0, 3), null, 2)
                    : 'No JSON data yet'}
                  {jsonData && jsonData.length > 3 && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Showing 3 of {jsonData.length} items
                    </p>
                  )}
                </pre>
              </div>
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
