import SwiftUI
import Combine

@main
struct PanasApp: App {
    @StateObject private var appState = AppState()
    @StateObject private var walletManager = WalletManager()
    @StateObject private var aiManager = AIManager()
    @StateObject private var authManager = AuthManager()
    
    var body: some Scene {
        WindowGroup {
            ContentView()
                .environmentObject(appState)
                .environmentObject(walletManager)
                .environmentObject(aiManager)
                .environmentObject(authManager)
                .onAppear {
                    setupApp()
                }
        }
    }
    
    private func setupApp() {
        // Configurar notificaciones
        UNUserNotificationCenter.current().requestAuthorization(options: [.alert, .badge, .sound]) { granted, error in
            if granted {
                DispatchQueue.main.async {
                    UIApplication.shared.registerForRemoteNotifications()
                }
            }
        }
        
        // Configurar managers
        walletManager.setup()
        aiManager.setup()
        authManager.setup()
        
        // Cargar configuración remota
        loadRemoteConfig()
    }
    
    private func loadRemoteConfig() {
        // TODO: Implementar carga de configuración remota
        appState.updateRemoteConfig([
            "ai_enabled": true,
            "blockchain_enabled": true,
            "telemedicine_enabled": true,
            "education_enabled": true,
            "launch_date": "2025-11-11"
        ])
    }
}

// =============================================================================
// APP STATE
// =============================================================================

class AppState: ObservableObject {
    @Published var isOnboardingComplete = false
    @Published var currentTab: Tab = .home
    @Published var remoteConfig: [String: Any] = [:]
    @Published var isLoading = false
    @Published var error: String?
    
    enum Tab: String, CaseIterable {
        case home = "home"
        case wallet = "wallet"
        case ai = "ai"
        case health = "health"
        case education = "education"
        case profile = "profile"
        
        var title: String {
            switch self {
            case .home: return "Inicio"
            case .wallet: return "Wallet"
            case .ai: return "IA"
            case .health: return "Salud"
            case .education: return "Educación"
            case .profile: return "Perfil"
            }
        }
        
        var icon: String {
            switch self {
            case .home: return "house.fill"
            case .wallet: return "wallet.pass.fill"
            case .ai: return "brain.head.profile"
            case .health: return "cross.fill"
            case .education: return "book.fill"
            case .profile: return "person.fill"
            }
        }
    }
    
    func updateRemoteConfig(_ config: [String: Any]) {
        remoteConfig = config
    }
    
    func setError(_ error: String?) {
        self.error = error
    }
    
    func clearError() {
        error = nil
    }
}

// =============================================================================
// WALLET MANAGER
// =============================================================================

class WalletManager: ObservableObject {
    @Published var isConnected = false
    @Published var currentWallet: Wallet?
    @Published var balance: TokenBalance?
    @Published var transactions: [Transaction] = []
    @Published var isLoading = false
    @Published var error: String?
    
    private var cancellables = Set<AnyCancellable>()
    
    func setup() {
        // Configurar observadores de notificaciones
        NotificationCenter.default.publisher(for: .walletConnected)
            .sink { [weak self] notification in
                self?.handleWalletConnected(notification)
            }
            .store(in: &cancellables)
        
        NotificationCenter.default.publisher(for: .walletDisconnected)
            .sink { [weak self] _ in
                self?.handleWalletDisconnected()
            }
            .store(in: &cancellables)
    }
    
    func connectWallet() {
        isLoading = true
        error = nil
        
        // TODO: Implementar conexión real con wallet
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
            self.isConnected = true
            self.currentWallet = Wallet(
                address: "0x1234567890abcdef",
                chainId: "1",
                isConnected: true,
                provider: "panas"
            )
            self.isLoading = false
            self.loadBalance()
            self.loadTransactions()
        }
    }
    
    func disconnectWallet() {
        isConnected = false
        currentWallet = nil
        balance = nil
        transactions = []
    }
    
    private func loadBalance() {
        // TODO: Implementar carga real de balance
        balance = TokenBalance(
            address: currentWallet?.address ?? "",
            algorand: ["algo": 100.0, "panas": 50.0, "vaser": 25.0],
            ton: ["ton": 10.0, "kuchiuyas": 5.0],
            solana: ["sol": 5.0, "usdc": 100.0],
            total_usd: 1000.0
        )
    }
    
    private func loadTransactions() {
        // TODO: Implementar carga real de transacciones
        transactions = [
            Transaction(
                hash: "0xabc123",
                from_address: "0x1234567890abcdef",
                to_address: "0xfedcba0987654321",
                amount: 10.0,
                token: "panas",
                blockchain: "algorand",
                status: "confirmed"
            )
        ]
    }
    
    private func handleWalletConnected(_ notification: Notification) {
        if let wallet = notification.object as? Wallet {
            currentWallet = wallet
            isConnected = true
            loadBalance()
            loadTransactions()
        }
    }
    
    private func handleWalletDisconnected() {
        disconnectWallet()
    }
}

// =============================================================================
// AI MANAGER
// =============================================================================

class AIManager: ObservableObject {
    @Published var isGenerating = false
    @Published var lastResponse: String?
    @Published var error: String?
    @Published var availableModels: [AIModel] = []
    
    private var cancellables = Set<AnyCancellable>()
    
    func setup() {
        loadAvailableModels()
    }
    
    func generateText(prompt: String, model: AIModel = .gpt4) {
        isGenerating = true
        error = nil
        
        // TODO: Implementar llamada real a API de IA
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
            self.lastResponse = "Respuesta generada para: \(prompt)"
            self.isGenerating = false
        }
    }
    
    func generateImage(prompt: String, style: String = "realistic") {
        isGenerating = true
        error = nil
        
        // TODO: Implementar generación real de imagen
        DispatchQueue.main.asyncAfter(deadline: .now() + 5) {
            self.isGenerating = false
        }
    }
    
    func generateMedicalAdvice(symptoms: [String], history: String? = nil) {
        isGenerating = true
        error = nil
        
        let prompt = "Síntomas: \(symptoms.joined(separator: ", "))"
        generateText(prompt: prompt, model: .gpt4Medical)
    }
    
    private func loadAvailableModels() {
        availableModels = [.gpt4, .gpt35Turbo, .gpt4Medical, .gpt4Education]
    }
}

// =============================================================================
// AUTH MANAGER
// =============================================================================

class AuthManager: ObservableObject {
    @Published var isAuthenticated = false
    @Published var currentUser: User?
    @Published var isLoading = false
    @Published var error: String?
    
    private var cancellables = Set<AnyCancellable>()
    
    func setup() {
        checkAuthStatus()
    }
    
    func login(email: String, password: String) {
        isLoading = true
        error = nil
        
        // TODO: Implementar login real
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
            self.currentUser = User(
                id: "1",
                email: email,
                username: "usuario",
                full_name: "Usuario PANAS",
                role: "usuario",
                is_active: true,
                email_verified: true
            )
            self.isAuthenticated = true
            self.isLoading = false
        }
    }
    
    func logout() {
        isAuthenticated = false
        currentUser = nil
    }
    
    private func checkAuthStatus() {
        // TODO: Implementar verificación de estado de autenticación
        // Por ahora, asumir que no está autenticado
        isAuthenticated = false
    }
}

// =============================================================================
// MODELS
// =============================================================================

struct Wallet {
    let address: String
    let chainId: String
    let isConnected: Bool
    let provider: String
}

struct TokenBalance {
    let address: String
    let algorand: [String: Double]
    let ton: [String: Double]
    let solana: [String: Double]
    let total_usd: Double
}

struct Transaction {
    let hash: String
    let from_address: String
    let to_address: String
    let amount: Double
    let token: String
    let blockchain: String
    let status: String
}

struct User {
    let id: String
    let email: String
    let username: String
    let full_name: String
    let role: String
    let is_active: Bool
    let email_verified: Bool
}

enum AIModel: String, CaseIterable {
    case gpt4 = "gpt-4"
    case gpt35Turbo = "gpt-3.5-turbo"
    case gpt4Medical = "gpt-4-medical"
    case gpt4Education = "gpt-4-education"
    
    var displayName: String {
        switch self {
        case .gpt4: return "GPT-4"
        case .gpt35Turbo: return "GPT-3.5 Turbo"
        case .gpt4Medical: return "GPT-4 Medical"
        case .gpt4Education: return "GPT-4 Education"
        }
    }
}

// =============================================================================
// NOTIFICATIONS
// =============================================================================

extension Notification.Name {
    static let walletConnected = Notification.Name("walletConnected")
    static let walletDisconnected = Notification.Name("walletDisconnected")
}
