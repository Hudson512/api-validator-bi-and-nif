# API de Validação SEPE v2.0 🚀

Sistema profissional de validação de documentos angolanos (NIF e BI) via site oficial do SEPE.

## 📋 Características

- ✅ **Validação em tempo real** com o site oficial SEPE
- 🏗️ **Arquitetura modular** com separação de responsabilidades
- 🔒 **Sistema de segurança** com rate limiting e CORS
- 📊 **Logs detalhados** para auditoria
- 🚀 **API RESTful** compatível com qualquer cliente
- 🔄 **Validação múltipla** em lote
- 📱 **Documentação interativa** na raiz da API

## 🏗️ Estrutura do Projeto

```
├── server.js                 # Ponto de entrada da aplicação
├── src/                      # Código fonte principal
│   ├── app.js               # Configuração do Express
│   ├── controllers/         # Controladores da API
│   │   └── ValidationController.js
│   ├── services/            # Lógica de negócio
│   │   └── ValidationService.js
│   ├── routes/              # Definição de rotas
│   │   └── validationRoutes.js
│   ├── middleware/          # Middlewares personalizados
│   │   └── validationMiddleware.js
│   ├── validators/          # Classes de validação Playwright
│   │   ├── validador-base.js
│   │   ├── validador-nif.js
│   │   ├── validador-bi.js
│   │   └── validador-documentos.js
│   └── utils/               # Utilitários
│       └── logger.js
├── config/                  # Configurações
│   └── app.config.js
├── tests/                   # Testes da aplicação
│   └── test-rapido.js
├── docs/                    # Documentação
├── logs/                    # Arquivos de log
└── public/                  # Arquivos estáticos
```

## 🚀 Instalação e Execução

### Pré-requisitos

- **Node.js** 14.0 ou superior
- **npm** ou **yarn**

### Instalação Automática (Recomendado)

**Windows:**
```bash
# Clonar o repositório
git clone <url-do-repositorio>
cd validador-sepe-api

# Executar setup automático
setup.bat
```

**Linux/macOS:**
```bash
# Clonar o repositório
git clone <url-do-repositorio>
cd validador-sepe-api

# Dar permissão e executar setup
chmod +x setup.sh
./setup.sh
```

### Instalação Manual

```bash
# Instalar dependências (automaticamente instala Playwright)
npm install

# OU usar o comando de setup alternativo
npm run setup
```

### Execução

```bash
# Ambiente de produção
npm start

# Ambiente de desenvolvimento (com auto-reload)
npm run dev

# Executar testes
npm test
```

## 📡 Endpoints da API

### Status da API
```http
GET /api/status
```

### Validação Individual

#### Validar NIF
```http
POST /api/validar/nif
Content-Type: application/json

{
  "nif": "5402132186",
  "options": {
    "headless": true,
    "timeout": 30000
  }
}
```

#### Validar BI
```http
POST /api/validar/bi
Content-Type: application/json

{
  "bi": "007076077LA049",
  "options": {
    "headless": true,
    "timeout": 30000
  }
}
```

#### Validação Completa (NIF + BI)
```http
POST /api/validar/completo
Content-Type: application/json

{
  "nif": "5402132186",
  "bi": "007076077LA049",
  "options": {
    "headless": true,
    "timeout": 40000
  }
}
```

### Validação Múltipla

#### Validar Múltiplos NIFs
```http
POST /api/validar/multiplos/nif
Content-Type: application/json

{
  "nifs": ["5402132186", "123456789"],
  "options": {
    "headless": true,
    "timeout": 30000,
    "delay": 2000
  }
}
```

#### Validar Múltiplos BIs
```http
POST /api/validar/multiplos/bi
Content-Type: application/json

{
  "bis": ["007076077LA049", "123456789LA123"],
  "options": {
    "headless": true,
    "timeout": 30000,
    "delay": 2000
  }
}
```

## 📊 Exemplo de Resposta

### Validação de BI (Sucesso)
```json
{
  "sucesso": true,
  "dados": {
    "bi": "007076077LA049",
    "valido": true,
    "nome": "HUDSON NHANGA MATEQUE",
    "nif": "007076077LA049",
    "data_nasc": "2000-08-29",
    "genero": "M",
    "pai_nome_completo": "SIMAO ANTONIO PAIXAO MATEQUE",
    "mae_nome_completo": "DOMINGAS JOSE NHANGA",
    "estado_civil": "SOLTEIRO",
    "dadosServidor": {
      "numero": "007076077LA049",
      "nome": "HUDSON NHANGA MATEQUE",
      "nif": "007076077LA049",
      "data_nasc": "2000-08-29",
      "genero": "M",
      "naturalidade": null,
      "pai_nome_completo": "SIMAO ANTONIO PAIXAO MATEQUE",
      "mae_nome_completo": "DOMINGAS JOSE NHANGA",
      "estado_civil": "SOLTEIRO",
      "data_emissao": null,
      "emissao_local": null
    }
  },
  "mensagem": "Documento validado com sucesso",
  "timestamp": "2025-10-07T11:30:00.000Z",
  "tempoProcessamento": "12500ms"
}
```

## 🔒 Segurança

### Rate Limiting
- **Limite**: 100 requisições por IP a cada 15 minutos
- **Headers**: `X-RateLimit-*` incluídos nas respostas

### CORS
- **Origens permitidas**: Configuráveis via variável de ambiente
- **Métodos**: GET, POST
- **Headers**: Content-Type, Authorization

### Validação de Dados
- Validação rigorosa de formato de NIF e BI
- Sanitização de entrada
- Timeouts configuráveis

## 🛠️ Configuração

### Variáveis de Ambiente

```bash
# Servidor
PORT=3000
HOST=localhost
NODE_ENV=production

# Segurança
ALLOWED_ORIGINS=http://localhost:3000,https://meu-site.com

# Logging
LOG_LEVEL=info
```

### Configurações Avançadas

Edite `config/app.config.js` para personalizar:

- Timeouts do Playwright
- Limites de rate limiting
- Configurações de logging
- URLs do SEPE

## 📝 Logs

Os logs são salvos automaticamente em:
- **Localização**: `./logs/`
- **Formato**: `YYYY-MM-DD.log`
- **Níveis**: INFO, WARN, ERROR, DEBUG

## 🧪 Testes

```bash
# Executar todos os testes
npm test

# Teste específico da API
node tests/test-rapido.js
```

## 📚 Documentação Adicional

- **API Interativa**: Acesse `http://localhost:3000/` após iniciar o servidor
- **Status**: `http://localhost:3000/api/status`

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## ✨ Changelog

### v2.0.0
- 🏗️ Arquitetura completamente reestruturada
- 📁 Organização modular do código
- 🔒 Sistema de segurança aprimorado
- 📊 Sistema de logging profissional
- 🧪 Testes organizados
- 📚 Documentação completa

### v1.0.0
- ✅ Validação básica de NIF e BI
- 🚀 API REST inicial
- 🔄 Validação múltipla

---

**Desenvolvido com ❤️ para a comunidade angolana**