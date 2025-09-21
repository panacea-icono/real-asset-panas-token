import SwiftUI

struct ContentView: View {
    @EnvironmentObject var appState: AppState
    @EnvironmentObject var authManager: AuthManager
    
    var body: some View {
        Group {
            if authManager.isAuthenticated {
                MainTabView()
            } else {
                OnboardingView()
            }
        }
        .alert("Error", isPresented: .constant(appState.error != nil)) {
            Button("OK") {
                appState.clearError()
            }
        } message: {
            if let error = appState.error {
                Text(error)
            }
        }
    }
}

// =============================================================================
// MAIN TAB VIEW
// =============================================================================

struct MainTabView: View {
    @EnvironmentObject var appState: AppState
    
    var body: some View {
        TabView(selection: $appState.currentTab) {
            HomeView()
                .tabItem {
                    Image(systemName: AppState.Tab.home.icon)
                    Text(AppState.Tab.home.title)
                }
                .tag(AppState.Tab.home)
            
            WalletView()
                .tabItem {
                    Image(systemName: AppState.Tab.wallet.icon)
                    Text(AppState.Tab.wallet.title)
                }
                .tag(AppState.Tab.wallet)
            
            AIView()
                .tabItem {
                    Image(systemName: AppState.Tab.ai.icon)
                    Text(AppState.Tab.ai.title)
                }
                .tag(AppState.Tab.ai)
            
            HealthView()
                .tabItem {
                    Image(systemName: AppState.Tab.health.icon)
                    Text(AppState.Tab.health.title)
                }
                .tag(AppState.Tab.health)
            
            EducationView()
                .tabItem {
                    Image(systemName: AppState.Tab.education.icon)
                    Text(AppState.Tab.education.title)
                }
                .tag(AppState.Tab.education)
            
            ProfileView()
                .tabItem {
                    Image(systemName: AppState.Tab.profile.icon)
                    Text(AppState.Tab.profile.title)
                }
                .tag(AppState.Tab.profile)
        }
        .accentColor(.panasBlue)
    }
}

// =============================================================================
// ONBOARDING VIEW
// =============================================================================

struct OnboardingView: View {
    @EnvironmentObject var authManager: AuthManager
    @State private var email = ""
    @State private var password = ""
    @State private var isLogin = true
    
    var body: some View {
        NavigationView {
            VStack(spacing: 30) {
                // Logo y título
                VStack(spacing: 20) {
                    Image(systemName: "cross.fill")
                        .font(.system(size: 80))
                        .foregroundColor(.panasBlue)
                    
                    Text("PANAS.app")
                        .font(.largeTitle)
                        .fontWeight(.bold)
                        .foregroundColor(.panasBlue)
                    
                    Text("Blockchain + IA + Estilo de vida")
                        .font(.headline)
                        .foregroundColor(.gray)
                        .multilineTextAlignment(.center)
                }
                .padding(.top, 50)
                
                Spacer()
                
                // Formulario de login/registro
                VStack(spacing: 20) {
                    if isLogin {
                        LoginForm(email: $email, password: $password)
                    } else {
                        RegisterForm(email: $email, password: $password)
                    }
                    
                    Button(action: {
                        if isLogin {
                            authManager.login(email: email, password: password)
                        } else {
                            // TODO: Implementar registro
                        }
                    }) {
                        Text(isLogin ? "Iniciar Sesión" : "Registrarse")
                            .font(.headline)
                            .foregroundColor(.white)
                            .frame(maxWidth: .infinity)
                            .padding()
                            .background(Color.panasBlue)
                            .cornerRadius(10)
                    }
                    .disabled(authManager.isLoading)
                    
                    Button(action: {
                        isLogin.toggle()
                    }) {
                        Text(isLogin ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia sesión")
                            .foregroundColor(.panasBlue)
                    }
                }
                .padding(.horizontal, 30)
                
                Spacer()
                
                // Footer
                VStack(spacing: 10) {
                    Text("Desde Bolivia para el mundo")
                        .font(.caption)
                        .foregroundColor(.gray)
                    
                    Text("© 2025 Panacea Icono S.A.")
                        .font(.caption2)
                        .foregroundColor(.gray)
                }
                .padding(.bottom, 30)
            }
            .navigationBarHidden(true)
        }
    }
}

// =============================================================================
// LOGIN FORM
// =============================================================================

struct LoginForm: View {
    @Binding var email: String
    @Binding var password: String
    
    var body: some View {
        VStack(spacing: 15) {
            TextField("Email", text: $email)
                .textFieldStyle(RoundedBorderTextFieldStyle())
                .keyboardType(.emailAddress)
                .autocapitalization(.none)
            
            SecureField("Contraseña", text: $password)
                .textFieldStyle(RoundedBorderTextFieldStyle())
        }
    }
}

// =============================================================================
// REGISTER FORM
// =============================================================================

struct RegisterForm: View {
    @Binding var email: String
    @Binding var password: String
    @State private var confirmPassword = ""
    @State private var fullName = ""
    @State private var username = ""
    
    var body: some View {
        VStack(spacing: 15) {
            TextField("Nombre completo", text: $fullName)
                .textFieldStyle(RoundedBorderTextFieldStyle())
            
            TextField("Usuario", text: $username)
                .textFieldStyle(RoundedBorderTextFieldStyle())
                .autocapitalization(.none)
            
            TextField("Email", text: $email)
                .textFieldStyle(RoundedBorderTextFieldStyle())
                .keyboardType(.emailAddress)
                .autocapitalization(.none)
            
            SecureField("Contraseña", text: $password)
                .textFieldStyle(RoundedBorderTextFieldStyle())
            
            SecureField("Confirmar contraseña", text: $confirmPassword)
                .textFieldStyle(RoundedBorderTextFieldStyle())
        }
    }
}

// =============================================================================
// HOME VIEW
// =============================================================================

struct HomeView: View {
    @EnvironmentObject var appState: AppState
    @EnvironmentObject var walletManager: WalletManager
    @EnvironmentObject var aiManager: AIManager
    
    var body: some View {
        NavigationView {
            ScrollView {
                VStack(spacing: 20) {
                    // Header
                    HStack {
                        VStack(alignment: .leading) {
                            Text("¡Hola!")
                                .font(.title2)
                                .foregroundColor(.gray)
                            
                            Text("Bienvenido a PANAS")
                                .font(.largeTitle)
                                .fontWeight(.bold)
                                .foregroundColor(.panasBlue)
                        }
                        
                        Spacer()
                        
                        Button(action: {
                            // TODO: Implementar notificaciones
                        }) {
                            Image(systemName: "bell.fill")
                                .font(.title2)
                                .foregroundColor(.panasBlue)
                        }
                    }
                    .padding(.horizontal)
                    
                    // Cards principales
                    LazyVGrid(columns: [
                        GridItem(.flexible()),
                        GridItem(.flexible())
                    ], spacing: 15) {
                        FeatureCard(
                            title: "Wallet",
                            subtitle: "Gestiona tus tokens",
                            icon: "wallet.pass.fill",
                            color: .panasBlue
                        ) {
                            appState.currentTab = .wallet
                        }
                        
                        FeatureCard(
                            title: "IA Creativa",
                            subtitle: "Genera contenido",
                            icon: "brain.head.profile",
                            color: .panasGreen
                        ) {
                            appState.currentTab = .ai
                        }
                        
                        FeatureCard(
                            title: "Salud",
                            subtitle: "Telemedicina",
                            icon: "cross.fill",
                            color: .panasRed
                        ) {
                            appState.currentTab = .health
                        }
                        
                        FeatureCard(
                            title: "Educación",
                            subtitle: "Aprende y crece",
                            icon: "book.fill",
                            color: .panasOrange
                        ) {
                            appState.currentTab = .education
                        }
                    }
                    .padding(.horizontal)
                    
                    // Estado del wallet
                    if walletManager.isConnected {
                        WalletStatusCard()
                    } else {
                        ConnectWalletCard()
                    }
                    
                    // Últimas actividades
                    RecentActivityCard()
                }
                .padding(.vertical)
            }
            .navigationTitle("PANAS")
            .navigationBarTitleDisplayMode(.large)
        }
    }
}

// =============================================================================
// FEATURE CARD
// =============================================================================

struct FeatureCard: View {
    let title: String
    let subtitle: String
    let icon: String
    let color: Color
    let action: () -> Void
    
    var body: some View {
        Button(action: action) {
            VStack(spacing: 10) {
                Image(systemName: icon)
                    .font(.system(size: 30))
                    .foregroundColor(color)
                
                Text(title)
                    .font(.headline)
                    .foregroundColor(.primary)
                
                Text(subtitle)
                    .font(.caption)
                    .foregroundColor(.gray)
                    .multilineTextAlignment(.center)
            }
            .frame(maxWidth: .infinity)
            .padding()
            .background(Color(.systemGray6))
            .cornerRadius(15)
        }
        .buttonStyle(PlainButtonStyle())
    }
}

// =============================================================================
// WALLET STATUS CARD
// =============================================================================

struct WalletStatusCard: View {
    @EnvironmentObject var walletManager: WalletManager
    
    var body: some View {
        VStack(alignment: .leading, spacing: 15) {
            HStack {
                Image(systemName: "wallet.pass.fill")
                    .foregroundColor(.panasBlue)
                Text("Wallet Conectada")
                    .font(.headline)
                Spacer()
                Button("Desconectar") {
                    walletManager.disconnectWallet()
                }
                .font(.caption)
                .foregroundColor(.red)
            }
            
            if let balance = walletManager.balance {
                VStack(alignment: .leading, spacing: 5) {
                    Text("Balance Total")
                        .font(.caption)
                        .foregroundColor(.gray)
                    Text("$\(balance.total_usd, specifier: "%.2f")")
                        .font(.title2)
                        .fontWeight(.bold)
                        .foregroundColor(.panasBlue)
                }
            }
        }
        .padding()
        .background(Color(.systemGray6))
        .cornerRadius(15)
        .padding(.horizontal)
    }
}

// =============================================================================
// CONNECT WALLET CARD
// =============================================================================

struct ConnectWalletCard: View {
    @EnvironmentObject var walletManager: WalletManager
    
    var body: some View {
        VStack(spacing: 15) {
            Image(systemName: "wallet.pass")
                .font(.system(size: 40))
                .foregroundColor(.gray)
            
            Text("Conecta tu Wallet")
                .font(.headline)
            
            Text("Gestiona tus tokens PANAS, VASER y Kuchiuyas NFT")
                .font(.caption)
                .foregroundColor(.gray)
                .multilineTextAlignment(.center)
            
            Button("Conectar Wallet") {
                walletManager.connectWallet()
            }
            .font(.headline)
            .foregroundColor(.white)
            .padding()
            .background(Color.panasBlue)
            .cornerRadius(10)
        }
        .padding()
        .background(Color(.systemGray6))
        .cornerRadius(15)
        .padding(.horizontal)
    }
}

// =============================================================================
// RECENT ACTIVITY CARD
// =============================================================================

struct RecentActivityCard: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 15) {
            Text("Actividad Reciente")
                .font(.headline)
            
            VStack(spacing: 10) {
                ActivityItem(
                    icon: "arrow.up.right",
                    title: "Transacción enviada",
                    subtitle: "10 PANAS → 0x1234...",
                    time: "Hace 2 horas"
                )
                
                ActivityItem(
                    icon: "brain.head.profile",
                    title: "IA generó contenido",
                    subtitle: "Imagen creada con Stable Diffusion",
                    time: "Hace 4 horas"
                )
                
                ActivityItem(
                    icon: "cross.fill",
                    title: "Consulta médica",
                    subtitle: "Síntomas analizados",
                    time: "Ayer"
                )
            }
        }
        .padding()
        .background(Color(.systemGray6))
        .cornerRadius(15)
        .padding(.horizontal)
    }
}

// =============================================================================
// ACTIVITY ITEM
// =============================================================================

struct ActivityItem: View {
    let icon: String
    let title: String
    let subtitle: String
    let time: String
    
    var body: some View {
        HStack(spacing: 15) {
            Image(systemName: icon)
                .font(.title3)
                .foregroundColor(.panasBlue)
                .frame(width: 30)
            
            VStack(alignment: .leading, spacing: 2) {
                Text(title)
                    .font(.subheadline)
                    .fontWeight(.medium)
                
                Text(subtitle)
                    .font(.caption)
                    .foregroundColor(.gray)
            }
            
            Spacer()
            
            Text(time)
                .font(.caption2)
                .foregroundColor(.gray)
        }
    }
}

// =============================================================================
// PLACEHOLDER VIEWS
// =============================================================================

struct WalletView: View {
    var body: some View {
        NavigationView {
            Text("Wallet View")
                .navigationTitle("Wallet")
        }
    }
}

struct AIView: View {
    var body: some View {
        NavigationView {
            Text("AI View")
                .navigationTitle("IA Creativa")
        }
    }
}

struct HealthView: View {
    var body: some View {
        NavigationView {
            Text("Health View")
                .navigationTitle("Salud")
        }
    }
}

struct EducationView: View {
    var body: some View {
        NavigationView {
            Text("Education View")
                .navigationTitle("Educación")
        }
    }
}

struct ProfileView: View {
    var body: some View {
        NavigationView {
            Text("Profile View")
                .navigationTitle("Perfil")
        }
    }
}

// =============================================================================
// COLORS
// =============================================================================

extension Color {
    static let panasBlue = Color(red: 0.0, green: 0.83, blue: 0.67)
    static let panasGreen = Color(red: 0.0, green: 0.71, blue: 0.51)
    static let panasRed = Color(red: 1.0, green: 0.42, blue: 0.42)
    static let panasOrange = Color(red: 1.0, green: 0.65, blue: 0.0)
}

#Preview {
    ContentView()
        .environmentObject(AppState())
        .environmentObject(WalletManager())
        .environmentObject(AIManager())
        .environmentObject(AuthManager())
}
