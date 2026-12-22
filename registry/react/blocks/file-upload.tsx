import * as React from 'react'
import { Upload } from 'lucide-react'
import { type Accept, useDropzone } from 'react-dropzone'
import { cn } from '@/lib/utils'

export interface FileUploadProps {
  onFilesAccepted: (files: File[]) => void
  accept?: Accept
  maxSizeBytes?: number
  multiple?: boolean
  testId?: string
  className?: string
}

export function FileUpload({
  onFilesAccepted,
  accept,
  maxSizeBytes = 10 * 1024 * 1024,
  multiple = false,
  testId = 'file-upload',
  className,
}: FileUploadProps): React.JSX.Element {
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDropAccepted: onFilesAccepted,
    accept,
    maxSize: maxSizeBytes,
    multiple,
  })

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div
        {...getRootProps()}
        data-testid={testId}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-border p-6 text-center transition-colors',
          isDragActive ? 'border-primary bg-muted' : 'hover:bg-muted/50',
        )}
      >
        <input {...getInputProps()} data-testid={`${testId}-input`} />
        <Upload className="size-5 text-muted-foreground" />
        <p className="mt-2 text-sm text-foreground">点击或拖拽文件到此区域上传</p>
        <p className="mt-1 text-xs text-muted-foreground">
          单个文件不超过 {Math.round(maxSizeBytes / 1024 / 1024)} MB
        </p>
      </div>
      {fileRejections.length > 0 && (
        <p data-testid={`${testId}-error`} className="text-xs text-destructive">
          文件格式或大小不符合要求，请重新选择。
        </p>
      )}
    </div>
  )
}
