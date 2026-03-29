/* ===== Dark Mode / Light Mode Toggle ===== */
/*
    FUNCIONALIDADE: Sistema de alternância entre Dark Mode e Light Mode
    
    COMO FUNCIONA:
    1. Detecta preferência do usuário via localStorage (persistência entre sessões)
    2. Detecta preferência do sistema operacional via matchMedia
    3. Aplica tema ao elemento <html> com atributo data-theme
    4. CSS usa variáveis customizadas (CSS Custom Properties) para cores
    5. Transição suave entre temas via CSS
    
    BENEFÍCIOS:
    - Reduz fadiga ocular em ambientes com pouca luz
    - Economiza bateria em dispositivos OLED
    - Melhora acessibilidade e usabilidade
    - Respeita preferência do sistema operacional
    - Persiste escolha do usuário entre sessões
    - Sem dependência de bibliotecas externas
*/

class ThemeToggle {
    constructor() {
        // Nomes das classes e atributos
        this.HTML_TAG = document.documentElement;
        this.STORAGE_KEY = 'theme-preference';
        this.THEME_DARK = 'dark';
        this.THEME_LIGHT = 'light';
        
        // Elementos do DOM
        this.themeToggleBtn = document.getElementById('theme-toggle');
        this.themeIcon = document.getElementById('theme-icon');
        
        // Inicializar ao carregar a página
        this.init();
    }
    
    init() {
        /*
            INICIALIZAÇÃO:
            1. Obter tema salvo no localStorage ou usar preferência do sistema
            2. Aplicar tema ao carregamento da página (evita flash de cor errada)
            3. Adicionar evento ao botão de toggle
            4. Atualizar ícone do botão
        */
        const savedTheme = this.getStoredTheme();
        const preferredTheme = savedTheme || this.getSystemTheme();
        
        // Aplicar tema imediatamente (antes de renderizar a página)
        this.setTheme(preferredTheme, false);
        
        // Adicionar listener ao botão
        if (this.themeToggleBtn) {
            this.themeToggleBtn.addEventListener('click', () => this.toggleTheme());
        }
        
        // Detectar mudanças de preferência do sistema
        this.detectSystemThemeChange();
    }
    
    getStoredTheme() {
        /*
            Recupera tema salvo no localStorage
            Retorna null se nada foi salvo (então usará preferência do sistema)
        */
        return localStorage.getItem(this.STORAGE_KEY);
    }
    
    saveTheme(theme) {
        /*
            Salva tema no localStorage para persistência entre sessões
            Motivo: Respeitar escolha do usuário mesmo após fechar o navegador
        */
        localStorage.setItem(this.STORAGE_KEY, theme);
    }
    
    getSystemTheme() {
        /*
            Detecta preferência de tema do sistema operacional
            
            COMPATIBILIDADE:
            - Windows 10+: Dark mode nas Configurações
            - macOS: Modo Escuro nas Preferências do Sistema
            - Linux/GNOME: Tema escuro nas Configurações
            - iOS: Modo Escuro nas Configurações
            - Android: Tema escuro no Android 10+
            
            Fallback: Light mode se não puder detectar
        */
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return this.THEME_DARK;
        }
        return this.THEME_LIGHT;
    }
    
    detectSystemThemeChange() {
        /*
            Detecta mudanças de preferência de tema do sistema em tempo real
            
            Cenário: Usuário muda tema do SO enquanto o site está aberto
            Ação: Aplicar novo tema se o usuário ainda não tiver escolhido manualmente
        */
        if (!window.matchMedia) return; // Suporte para navegadores antigos
        
        const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        darkModeQuery.addEventListener('change', (e) => {
            // Só aplicar se usuário não salvou preferência manualmente
            if (!this.getStoredTheme()) {
                const newTheme = e.matches ? this.THEME_DARK : this.THEME_LIGHT;
                this.setTheme(newTheme, false);
            }
        });
    }
    
    setTheme(theme, shouldSave = true) {
        /*
            Define o tema aplicado à página
            
            PARÂMETROS:
            - theme: 'dark' ou 'light'
            - shouldSave: true para salvar no localStorage (usuário ativou manualmente)
                          false para apenas aplicar (carregamento inicial)
        */
        if (![this.THEME_DARK, this.THEME_LIGHT].includes(theme)) {
            console.warn(`Tema inválido: ${theme}. Usando light.`);
            theme = this.THEME_LIGHT;
        }
        
        // Aplicar tema ao elemento root
        this.HTML_TAG.setAttribute('data-theme', theme);
        
        // Salvar se necessário
        if (shouldSave) {
            this.saveTheme(theme);
        }
        
        // Atualizar ícone do botão
        this.updateToggleIcon(theme);
        
        // Anunciar mudança para acessibilidade
        this.announceThemeChange(theme);
    }
    
    toggleTheme() {
        /*
            Alterna entre temas light e dark
            Quando usuário clica no botão, salva sua preferência
        */
        const currentTheme = this.HTML_TAG.getAttribute('data-theme') || this.THEME_LIGHT;
        const newTheme = currentTheme === this.THEME_DARK ? this.THEME_LIGHT : this.THEME_DARK;
        
        this.setTheme(newTheme, true); // true = salvar preferência do usuário
    }
    
    updateToggleIcon(theme) {
        /*
            Atualiza ícone e texto do botão baseado no tema ativo
            
            Lógica:
            - Se tema ESCURO está ativo → mostrar ícone SOL (para ativar light mode)
            - Se tema CLARO está ativo → mostrar ícone LUA (para ativar dark mode)
        */
        if (!this.themeIcon) return;
        
        if (theme === this.THEME_DARK) {
            // Modo escuro está ativo, mostrar opção de mudar para claro (☀️)
            this.themeIcon.textContent = '☀️';
            this.themeToggleBtn.setAttribute('aria-label', 'Mudar para modo claro');
            this.themeToggleBtn.title = 'Modo claro';
        } else {
            // Modo claro está ativo, mostrar opção de mudar para escuro (🌙)
            this.themeIcon.textContent = '🌙';
            this.themeToggleBtn.setAttribute('aria-label', 'Mudar para modo escuro');
            this.themeToggleBtn.title = 'Modo escuro';
        }
    }
    
    announceThemeChange(theme) {
        /*
            Anuncia mudança de tema para leitores de tela
            Melhora acessibilidade para usuários com deficiência visual
        */
        const themeName = theme === this.THEME_DARK ? 'Modo escuro' : 'Modo claro';
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.textContent = `Tema alterado para ${themeName}`;
        announcement.style.position = 'absolute';
        announcement.style.left = '-10000px';
        
        document.body.appendChild(announcement);
        
        // Remover após anúncio ser lido
        setTimeout(() => announcement.remove(), 1000);
    }
}

// Inicializar quando o DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new ThemeToggle();
    });
} else {
    // DOM já está pronto
    new ThemeToggle();
}
