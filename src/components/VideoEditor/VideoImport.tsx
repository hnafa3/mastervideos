import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Upload, 
  Link2, 
  Youtube, 
  Music2,
  FolderOpen,
  FileVideo,
  X,
  Loader2
} from "lucide-react";
import { useState, useRef } from "react";
import { toast } from "sonner";

// TikTok icon component
const TikTokIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
  </svg>
);

interface UploadedFile {
  name: string;
  size: string;
  type: string;
  url: string;
}

export const VideoImport = () => {
  const [importUrl, setImportUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = () => {
    if (importUrl) {
      toast.success("Importando vídeo...", {
        description: "A IA está processando o conteúdo"
      });
    }
  };

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);

    const newFiles: UploadedFile[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Validate file type
      if (!file.type.startsWith('video/')) {
        toast.error(`${file.name} não é um vídeo válido`);
        continue;
      }

      // Validate file size (max 500MB)
      if (file.size > 500 * 1024 * 1024) {
        toast.error(`${file.name} excede o limite de 500MB`);
        continue;
      }

      const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
      
      newFiles.push({
        name: file.name,
        size: `${sizeInMB} MB`,
        type: file.type.replace('video/', '').toUpperCase(),
        url: URL.createObjectURL(file)
      });
    }

    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    setUploadedFiles(prev => [...prev, ...newFiles]);
    setIsUploading(false);

    if (newFiles.length > 0) {
      toast.success(`${newFiles.length} vídeo(s) carregado(s)`, {
        description: "Pronto para edição e otimização viral"
      });
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => {
      const newFiles = [...prev];
      URL.revokeObjectURL(newFiles[index].url);
      newFiles.splice(index, 1);
      return newFiles;
    });
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    
    if (files.length > 0) {
      const input = fileInputRef.current;
      if (input) {
        // Create a DataTransfer object to set files
        const dt = new DataTransfer();
        for (let i = 0; i < files.length; i++) {
          dt.items.add(files[i]);
        }
        input.files = dt.files;
        handleFileChange({ target: input } as React.ChangeEvent<HTMLInputElement>);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardContent className="p-4">
        <div className="space-y-4">
          {/* File Upload Area */}
          <div 
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="border-2 border-dashed border-border/50 rounded-lg p-6 text-center hover:border-primary/50 transition-colors cursor-pointer"
            onClick={handleFileSelect}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
            {isUploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Carregando vídeo(s)...</p>
              </div>
            ) : (
              <>
                <FolderOpen className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-medium">Arraste vídeos aqui ou clique para selecionar</p>
                <p className="text-xs text-muted-foreground mt-1">
                  MP4, MOV, AVI, MKV (máx. 500MB)
                </p>
              </>
            )}
          </div>

          {/* Uploaded Files List */}
          {uploadedFiles.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-medium text-muted-foreground">
                Vídeos carregados ({uploadedFiles.length})
              </span>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {uploadedFiles.map((file, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-2 p-2 bg-secondary/30 rounded-md"
                  >
                    <FileVideo className="w-4 h-4 text-primary" />
                    <span className="text-sm flex-1 truncate">{file.name}</span>
                    <Badge variant="outline" className="text-xs">{file.type}</Badge>
                    <span className="text-xs text-muted-foreground">{file.size}</span>
                    <Button 
                      size="icon" 
                      variant="ghost" 
                      className="h-6 w-6 hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(index);
                      }}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* URL Import */}
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Link2 className="w-4 h-4" />
              Importar de URL
            </label>
            <div className="flex gap-2">
              <Input
                placeholder="Cole o link do TikTok ou YouTube..."
                value={importUrl}
                onChange={(e) => setImportUrl(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleImport} disabled={!importUrl}>
                Importar
              </Button>
            </div>
          </div>

          {/* Quick Import Buttons */}
          <div className="grid grid-cols-5 gap-2">
            <Button 
              variant="outline" 
              className="flex-col h-auto py-3 hover:bg-[#00f2ea]/10 hover:border-[#00f2ea]/50 hover:text-[#00f2ea]"
            >
              <TikTokIcon />
              <span className="text-xs mt-1">TikTok</span>
            </Button>
            <Button 
              variant="outline" 
              className="flex-col h-auto py-3 hover:bg-red-500/10 hover:border-red-500/50 hover:text-red-500"
            >
              <Youtube className="w-5 h-5" />
              <span className="text-xs mt-1">YouTube</span>
            </Button>
            <Button 
              variant="outline" 
              className="flex-col h-auto py-3 hover:bg-pink-500/10 hover:border-pink-500/50 hover:text-pink-500"
            >
              <Music2 className="w-5 h-5" />
              <span className="text-xs mt-1">Reels</span>
            </Button>
            <Button 
              variant="outline" 
              className="flex-col h-auto py-3"
              onClick={handleFileSelect}
            >
              <Upload className="w-5 h-5" />
              <span className="text-xs mt-1">Upload</span>
            </Button>
            <Button 
              variant="outline" 
              className="flex-col h-auto py-3 hover:bg-blue-500/10 hover:border-blue-500/50 hover:text-blue-500"
              onClick={handleFileSelect}
            >
              <FolderOpen className="w-5 h-5" />
              <span className="text-xs mt-1">Meus Vídeos</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
