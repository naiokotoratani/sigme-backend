import { useState, useEffect } from "react";
// Imports padronizados com o caminho absoluto do seu projeto (/src/)
import { useToast } from "/src/hooks/use-toast";
import { ComponentService, ComponentItem } from "/src/services/api";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "/src/components/ui/table";
import { Button } from "/src/components/ui/button";
import { Input } from "/src/components/ui/input";
import { Label } from "/src/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "/src/components/ui/dialog";
import { Package, Plus, Trash2, Loader2 } from "lucide-react";

export function StockPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<ComponentItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  // Estados do Formulário
  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState("");
  const [quantidadeEstoque, setQuantidadeEstoque] = useState("");
  const [especificacaoTecnica, setEspecificacaoTecnica] = useState("");

  // Buscar itens do Back-end (GET)
  useEffect(() => {
    ComponentService.getAll()
      .then((data) => {
        setItems(data);
      })
      .catch((err) => {
        toast({
          title: "Erro de Conexão",
          description: err.message,
          variant: "destructive",
        });
      })
      .finally(() => setIsLoading(false));
  }, []);

  // Cadastrar novo item (POST)
  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!nome || !tipo || !quantidadeEstoque) {
      toast({
        title: "Aviso",
        description: "Por favor, preencha os campos obrigatórios.",
        variant: "destructive"
      });
      return;
    }

    try {
      const novoComponente = await ComponentService.create({
        nome,
        tipo,
        quantidadeEstoque: Number(quantidadeEstoque),
        especificacaoTecnica,
      });

      setItems((prev) => [...prev, novoComponente]);
      setIsOpen(false);
      
      setNome("");
      setTipo("");
      setQuantidadeEstoque("");
      setEspecificacaoTecnica("");

      toast({
        title: "Sucesso!",
        description: "Componente cadastrado no estoque do SIGME.",
      });
    } catch (err: any) {
      toast({
        title: "Erro de Validação",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  // Deletar item (DELETE)
  const handleDeleteItem = async (id: string) => {
    if (!confirm("Tem certeza que deseja remover este componente do estoque?")) return;

    try {
      await ComponentService.delete(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      toast({
        title: "Removido",
        description: "Componente excluído do estoque com sucesso.",
      });
    } catch (err: any) {
      toast({
        title: "Erro ao deletar",
        description: err.message,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Package className="h-6 w-6 text-indigo-600" />
            Controle de Estoque · SIGME
          </h2>
          <p className="text-sm text-muted-foreground">
            Gerencie o estoque de insumos e componentes para os satélites da Ideia Space.
          </p>
        </div>

        {/* Modal de Cadastro */}
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2">
              <Plus className="h-4 w-4" /> Adicionar Componente
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Novo Componente</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddItem} className="space-y-4 pt-4">
              <div className="space-y-1">
                <Label htmlFor="nome">Nome do Componente *</Label>
                <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: ESP32 WiFi NodeMCU" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="tipo">Tipo / Categoria *</Label>
                <Input id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} placeholder="Ex: Microcontrolador, Sensor" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="qtd">Quantidade Inicial *</Label>
                <Input id="qtd" type="number" value={quantidadeEstoque} onChange={(e) => setQuantidadeEstoque(e.target.value)} placeholder="Ex: 50" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="spec">Especificação Técnica</Label>
                <Input id="spec" value={especificacaoTecnica} onChange={(e) => setEspecificacaoTecnica(e.target.value)} placeholder="Ex: 240MHz, 4MB Flash" />
              </div>
              <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white mt-2">
                Salvar no SIGME
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabela de Dados */}
      <div className="border rounded-xl bg-white shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
            <p className="text-sm font-medium">Buscando estoque no servidor local...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <p className="text-sm">Nenhum componente cadastrado no banco de dados.</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="w-[100px]">ID Interno</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead className="text-center">Qtd. Disponível</TableHead>
                <TableHead>Especificação</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50/50">
                  <TableCell className="font-mono text-xs text-slate-500 font-medium p-4">
                    {item.id?.substring(0, 8)}...
                  </TableCell>
                  <TableCell className="font-medium text-slate-900">{item.nome}</TableCell>
                  <TableCell>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                      {item.tipo}
                    </span>
                  </TableCell>
                  <TableCell className="text-center font-semibold text-slate-700">
                    {item.quantidadeEstoque}
                  </TableCell>
                  <TableCell className="text-sm text-slate-600 max-w-[200px] truncate">
                    {item.especificacaoTecnica || "—"}
                  </TableCell>
                  <TableCell className="text-right p-4">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                      onClick={() => item.id && handleDeleteItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}