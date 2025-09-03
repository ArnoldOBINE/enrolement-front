<template>
  <div class="login-container">
    <!-- Background avec gradient animé amélioré -->
    <div class="login-background">
      <div class="gradient-orb gradient-orb-1"></div>
      <div class="gradient-orb gradient-orb-2"></div>
      <div class="gradient-orb gradient-orb-3"></div>
      <div class="gradient-orb gradient-orb-4"></div>
      <div class="floating-particles">
        <div class="particle" v-for="i in 20" :key="i" :style="{ '--delay': `${i * 0.1}s` }"></div>
      </div>
    </div>

    <!-- Contenu principal -->
    <div class="login-content">
      <!-- Section illustration améliorée -->
      <div class="login-illustration" v-if="!isMobile">
        <div class="illustration-container">
          <div class="illustration-content">
            <div class="hero-text">
              <h2 class="hero-title">Système d'Enrôlement</h2>
              <p class="hero-description">
                Gérez vos campagnes d'enrôlement avec efficacité et simplicité
              </p>
            </div>
            <div class="feature-list">
              <div class="feature-item">
                <div class="feature-icon">📊</div>
                <span>Suivi en temps réel</span>
              </div>
              <div class="feature-item">
                <div class="feature-icon">🔒</div>
                <span>Sécurité renforcée</span>
              </div>
              <div class="feature-item">
                <div class="feature-icon">📱</div>
                <span>Interface responsive</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Formulaire de connexion amélioré -->
      <div class="login-form-container">
        <div class="login-card" :class="{ 'animate-in': showForm }">
          <!-- Header amélioré -->
          <div class="login-header">
            <div class="login-logo">
              <div class="logo-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M12 2L2 7L12 12L22 7L12 2Z"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M2 17L12 22L22 17"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    d="M2 12L12 17L22 12"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
              </div>
            </div>
            <h1 class="login-title">Connexion</h1>
            <p class="login-subtitle">Accédez à votre espace de travail</p>
          </div>

          <!-- Formulaire amélioré -->
          <form @submit.prevent="login" class="login-form">
            <!-- Champ Nom d'utilisateur amélioré -->
            <div class="form-group" :class="{ focused: focusedField === 'username' }">
              <label class="form-label">Nom d'utilisateur</label>
              <div class="input-container">
                <div class="input-icon">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <circle
                      cx="12"
                      cy="7"
                      r="4"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </div>
                <input
                  v-model="credentials.username"
                  type="text"
                  placeholder="Entrez votre nom d'utilisateur"
                  required
                  class="form-input"
                  :class="{ error: error, 'has-value': credentials.username }"
                  @focus="focusedField = 'username'"
                  @blur="focusedField = null"
                />
                <div class="input-focus-border"></div>
              </div>
            </div>

            <!-- Champ Mot de passe amélioré -->
            <div class="form-group" :class="{ focused: focusedField === 'password' }">
              <label class="form-label">Mot de passe</label>
              <div class="input-container">
                <div class="input-icon">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect
                      x="3"
                      y="11"
                      width="18"
                      height="11"
                      rx="2"
                      ry="2"
                      stroke="currentColor"
                      stroke-width="2"
                    />
                    <circle cx="12" cy="16" r="1" fill="currentColor" />
                    <path
                      d="M7 11V7A5 5 0 0 1 17 7V11"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </div>
                <input
                  v-model="credentials.password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Entrez votre mot de passe"
                  required
                  class="form-input"
                  :class="{ error: error, 'has-value': credentials.password }"
                  @focus="focusedField = 'password'"
                  @blur="focusedField = null"
                />
                <button type="button" class="password-toggle" @click="showPassword = !showPassword">
                  <svg
                    v-if="!showPassword"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M1 12S5 4 12 4S23 12 23 12S19 20 12 20S1 12 1 12Z"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="3"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                  <svg v-else viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M17.94 17.94A10.07 10.07 0 0 1 12 20C5 20 1 12 1 12A18.45 18.45 0 0 1 5.06 5.06L17.94 17.94Z"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <path
                      d="M9.9 4.24A9.12 9.12 0 0 1 12 4C19 4 23 12 23 12A18.5 18.5 0 0 1 19.1 19.76L9.9 4.24Z"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                    <line
                      x1="1"
                      y1="1"
                      x2="23"
                      y2="23"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </button>
                <div class="input-focus-border"></div>
              </div>
            </div>

            <!-- Options du formulaire -->
            <div class="form-options">
              <label class="remember-me">
                <input type="checkbox" v-model="rememberMe" class="checkbox-input" />
                <span class="checkbox-custom"></span>
                Se souvenir de moi
              </label>
              <button type="button" class="forgot-password-link">Mot de passe oublié ?</button>
            </div>

            <!-- Message d'erreur amélioré -->
            <div v-if="error" class="error-message" :class="{ show: error }">
              <div class="error-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" />
                  <line x1="15" y1="9" x2="9" y2="15" stroke="currentColor" stroke-width="2" />
                  <line x1="9" y1="9" x2="15" y2="15" stroke="currentColor" stroke-width="2" />
                </svg>
              </div>
              <span>{{ error }}</span>
            </div>

            <!-- Bouton de connexion amélioré -->
            <button type="submit" class="login-button" :disabled="loading">
              <div class="button-content">
                <span v-if="loading" class="loading-spinner"></span>
                <span class="button-text">{{
                  loading ? 'Connexion en cours...' : 'Se connecter'
                }}</span>
              </div>
              <div class="button-background"></div>
            </button>
          </form>

          <!-- Footer amélioré -->
          <div class="login-footer">
            <div class="divider">
              <span>ou</span>
            </div>
            <p class="signup-text">
              Besoin d'aide ?
              <button type="button" class="signup-link">Contactez le support</button>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { login } from '@/services/authService'

export default {
  name: 'LoginPage',
  setup() {
    const router = useRouter()
    const route = useRoute()
    const auth = useAuthStore()

    const credentials = ref({ username: '', password: '' })
    const loading = ref(false)
    const error = ref('')
    const showPassword = ref(false)
    const showForm = ref(false)
    const isMobile = ref(false)
    const focusedField = ref(null)
    const rememberMe = ref(false)

    // Détection mobile
    const checkMobile = () => {
      isMobile.value = window.innerWidth < 768
    }

    // Animation d'entrée
    onMounted(async () => {
      checkMobile()
      window.addEventListener('resize', checkMobile)

      await nextTick()
      setTimeout(() => {
        showForm.value = true
      }, 100)
    })

    const handleLogin = async () => {
      loading.value = true
      error.value = ''

      try {
        const response = await login(credentials.value)
        if (response.data && response.data.token) {
          auth.setToken(response.data.token)
          await auth.loadProfile()

          const redirectPath = route.query.redirect || '/dashboard'
          router.push(redirectPath)
        }
      } catch (err) {
        error.value = err.response?.data?.message || "Nom d'utilisateur ou mot de passe incorrect"
      } finally {
        loading.value = false
      }
    }

    return {
      credentials,
      loading,
      error,
      showPassword,
      showForm,
      isMobile,
      focusedField,
      rememberMe,
      login: handleLogin
    }
  }
}
</script>

<style scoped>
/* Variables CSS pour la cohérence */
:root {
  --primary: #6366f1;
  --primary-dark: #4f46e5;
  --primary-light: #a5b4fc;
  --secondary: #f59e0b;
  --success: #10b981;
  --danger: #ef4444;
  --warning: #f59e0b;
  --info: #3b82f6;
  --gray-50: #f9fafb;
  --gray-100: #f3f4f6;
  --gray-200: #e5e7eb;
  --gray-300: #d1d5db;
  --gray-400: #9ca3af;
  --gray-500: #6b7280;
  --gray-600: #4b5563;
  --gray-700: #374151;
  --gray-800: #1f2937;
  --gray-900: #111827;
  --white: #ffffff;
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

/* Container principal */
.login-container {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

/* Background animé amélioré */
.login-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  z-index: 0;
}

.gradient-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(40px);
  animation: float 8s ease-in-out infinite;
}

.gradient-orb-1 {
  width: 300px;
  height: 300px;
  background: linear-gradient(45deg, #6366f1, #8b5cf6);
  top: -150px;
  left: -150px;
  animation-delay: 0s;
}

.gradient-orb-2 {
  width: 200px;
  height: 200px;
  background: linear-gradient(45deg, #f59e0b, #ef4444);
  top: 50%;
  right: -100px;
  animation-delay: 2s;
}

.gradient-orb-3 {
  width: 150px;
  height: 150px;
  background: linear-gradient(45deg, #10b981, #3b82f6);
  bottom: -75px;
  left: 30%;
  animation-delay: 4s;
}

.gradient-orb-4 {
  width: 100px;
  height: 100px;
  background: linear-gradient(45deg, #ec4899, #f97316);
  top: 20%;
  left: 60%;
  animation-delay: 6s;
}

/* Particules flottantes */
.floating-particles {
  position: absolute;
  width: 100%;
  height: 100%;
}

.particle {
  position: absolute;
  width: 4px;
  height: 4px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: particle-float 10s linear infinite;
  animation-delay: var(--delay);
}

.particle:nth-child(odd) {
  background: rgba(255, 255, 255, 0.5);
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0px) rotate(0deg) scale(1);
  }
  50% {
    transform: translateY(-30px) rotate(180deg) scale(1.1);
  }
}

@keyframes particle-float {
  0% {
    transform: translateY(100vh) translateX(0);
    opacity: 0;
  }
  10% {
    opacity: 1;
  }
  90% {
    opacity: 1;
  }
  100% {
    transform: translateY(-100px) translateX(100px);
    opacity: 0;
  }
}

/* Contenu principal */
.login-content {
  position: relative;
  z-index: 3;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  max-width: 1200px;
  width: 100%;
  align-items: center;
}

/* Section illustration améliorée */
.login-illustration {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.illustration-container {
  width: 100%;
  max-width: 450px;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  animation: slideInLeft 1s ease-out;
  overflow: hidden;
  position: relative;
}

.illustration-content {
  text-align: center;
  color: white;
  padding: 2rem;
  z-index: 2;
}

.hero-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 1rem 0;
  background: linear-gradient(135deg, #ffffff, #e0e7ff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-description {
  font-size: 1.1rem;
  color: rgba(255, 255, 255, 0.9);
  margin: 0 0 2rem 0;
  line-height: 1.6;
}

.feature-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.feature-item:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateX(10px);
}

.feature-icon {
  font-size: 1.25rem;
  width: 24px;
  text-align: center;
}

@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-60px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Container du formulaire */
.login-form-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  position: relative;
  z-index: 4;
}

/* Carte de connexion améliorée */
.login-card {
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(30px);
  border-radius: 28px;
  padding: 3rem;
  width: 100%;
  max-width: 450px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  opacity: 0;
  transform: translateY(40px) scale(0.95);
  transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  z-index: 5;
}

.login-card.animate-in {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* Header amélioré */
.login-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.login-logo {
  margin-bottom: 2rem;
}

.logo-icon {
  width: 70px;
  height: 70px;
  margin: 0 auto;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: var(--shadow-lg);
  transition: all 0.3s ease;
}

.logo-icon:hover {
  transform: scale(1.1) rotate(5deg);
  box-shadow: var(--shadow-xl);
}

.logo-icon svg {
  width: 32px;
  height: 32px;
}

.login-title {
  font-size: 2.25rem;
  font-weight: 800;
  color: var(--gray-900);
  margin: 0 0 0.75rem 0;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.login-subtitle {
  color: var(--gray-600);
  font-size: 1.1rem;
  margin: 0;
  font-weight: 500;
}

/* Formulaire amélioré */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
  position: relative;
  z-index: 1;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  transition: all 0.3s ease;
}

.form-group.focused {
  transform: translateY(-2px);
}

.form-label {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--gray-700);
  margin: 0;
  transition: color 0.3s ease;
}

.form-group.focused .form-label {
  color: var(--primary);
}

.input-container {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 1.25rem;
  z-index: 2;
  color: var(--gray-400);
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.form-group.focused .input-icon {
  color: var(--primary);
  transform: scale(1.1);
}

.input-icon svg {
  width: 18px;
  height: 18px;
}

.form-input {
  width: 100%;
  padding: 1.25rem 1.25rem 1.25rem 3.5rem;
  border: 2px solid var(--gray-200);
  border-radius: 16px;
  font-size: 1rem;
  background: var(--white);
  color: var(--gray-900);
  transition: all 0.3s ease;
  outline: none;
  position: relative;
  z-index: 1;
}

.form-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
  transform: translateY(-2px);
}

.form-input.has-value {
  border-color: var(--success);
}

.form-input.error {
  border-color: var(--danger);
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
}

.form-input::placeholder {
  color: var(--gray-400);
  transition: color 0.3s ease;
}

.form-input:focus::placeholder {
  color: var(--gray-300);
}

.input-focus-border {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: 16px;
  border: 2px solid transparent;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  background-clip: padding-box;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 0;
}

.form-group.focused .input-focus-border {
  opacity: 1;
}

.password-toggle {
  position: absolute;
  right: 1.25rem;
  z-index: 2;
  background: none;
  border: none;
  color: var(--gray-400);
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.password-toggle:hover {
  color: var(--gray-600);
  background: var(--gray-100);
  transform: scale(1.1);
}

.password-toggle svg {
  width: 18px;
  height: 18px;
}

/* Options du formulaire améliorées */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: -0.5rem;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.9rem;
  color: var(--gray-600);
  transition: color 0.3s ease;
}

.remember-me:hover {
  color: var(--gray-700);
}

.checkbox-input {
  display: none;
}

.checkbox-custom {
  width: 18px;
  height: 18px;
  border: 2px solid var(--gray-300);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  position: relative;
}

.checkbox-input:checked + .checkbox-custom {
  background: var(--primary);
  border-color: var(--primary);
}

.checkbox-input:checked + .checkbox-custom::after {
  content: '✓';
  color: white;
  font-size: 12px;
  font-weight: bold;
}

.forgot-password-link {
  background: none;
  border: none;
  color: var(--primary);
  font-size: 0.9rem;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.3s ease;
  padding: 0.5rem;
  border-radius: 8px;
}

.forgot-password-link:hover {
  color: var(--primary-dark);
  background: rgba(99, 102, 241, 0.1);
  transform: translateY(-1px);
}

/* Message d'erreur amélioré */
.error-message {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1.25rem;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 16px;
  color: var(--danger);
  font-size: 0.9rem;
  opacity: 0;
  transform: translateY(-10px);
  transition: all 0.4s ease;
}

.error-message.show {
  opacity: 1;
  transform: translateY(0);
}

.error-icon {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}

.error-icon svg {
  width: 100%;
  height: 100%;
}

/* Bouton de connexion amélioré */
.login-button {
  width: 100%;
  padding: 1.25rem 2rem;
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: white;
  border: none;
  border-radius: 16px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  box-shadow: var(--shadow-lg);
  position: relative;
  overflow: hidden;
  z-index: 1;
  margin-top: 1.5rem;
}

.login-button:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: var(--shadow-xl);
}

.login-button:active:not(:disabled) {
  transform: translateY(-1px);
}

.login-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.button-content {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.button-text {
  font-weight: 600;
}

.button-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, var(--primary-dark), var(--primary));
  opacity: 0;
  transition: opacity 0.3s ease;
}

.login-button:hover .button-background {
  opacity: 1;
}

.loading-spinner {
  width: 22px;
  height: 22px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

/* Footer amélioré */
.login-footer {
  margin-top: 2.5rem;
  text-align: center;
}

.divider {
  position: relative;
  text-align: center;
  margin: 2rem 0;
}

.divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: var(--gray-200);
}

.divider span {
  background: white;
  padding: 0 1rem;
  color: var(--gray-500);
  font-size: 0.9rem;
  font-weight: 500;
}

.signup-text {
  color: var(--gray-600);
  font-size: 0.9rem;
  margin: 0;
}

.signup-link {
  background: none;
  border: none;
  color: var(--primary);
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.3s ease;
  padding: 0.5rem;
  border-radius: 8px;
}

.signup-link:hover {
  color: var(--primary-dark);
  background: rgba(99, 102, 241, 0.1);
  transform: translateY(-1px);
}

/* Responsive Design amélioré */
@media (max-width: 768px) {
  .login-content {
    grid-template-columns: 1fr;
    gap: 2rem;
    padding: 1rem;
  }

  .login-illustration {
    display: none;
  }

  .login-form-container {
    padding: 1rem;
  }

  .login-card {
    padding: 2.5rem;
    max-width: 100%;
  }

  .login-title {
    font-size: 2rem;
  }

  .gradient-orb-1 {
    width: 200px;
    height: 200px;
    top: -100px;
    left: -100px;
  }

  .gradient-orb-2 {
    width: 150px;
    height: 150px;
    right: -75px;
  }

  .gradient-orb-3 {
    width: 100px;
    height: 100px;
    bottom: -50px;
  }

  .gradient-orb-4 {
    width: 80px;
    height: 80px;
    top: 15%;
    left: 50%;
  }
}

@media (max-width: 480px) {
  .login-container {
    padding: 0.5rem;
  }

  .login-card {
    padding: 2rem;
    border-radius: 24px;
  }

  .login-title {
    font-size: 1.75rem;
  }

  .form-input {
    padding: 1rem 1rem 1rem 3rem;
  }

  .input-icon {
    left: 1rem;
  }

  .password-toggle {
    right: 1rem;
  }

  .form-options {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
}

/* Animations et micro-interactions */
.login-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 32px 64px -12px rgba(0, 0, 0, 0.3);
}

.form-input:focus + .input-icon {
  color: var(--primary);
}

/* Effet de brillance sur le bouton */
.login-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
  transition: left 0.6s;
  z-index: 1;
}

.login-button:hover::before {
  left: 100%;
}
</style>
