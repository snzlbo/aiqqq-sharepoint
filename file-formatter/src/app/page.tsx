import FileUploader from '@/components/file-uploader'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export default function Home() {
  return (
    <div className="container mx-auto py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2">
          CSV to JSON Converter
        </h1>
        <p className="text-center text-muted-foreground mb-8">
          Upload your CSV file and convert it to JSON format with just one click
        </p>

        <Card className="w-full">
          <CardHeader>
            <CardTitle>File Converter</CardTitle>
            <CardDescription>
              Drag and drop your CSV file or click to browse
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FileUploader />
          </CardContent>
        </Card>

        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>
            Your files are processed locally in your browser. They are never
            uploaded to any server.
          </p>
        </div>
      </div>
    </div>
  )
}
