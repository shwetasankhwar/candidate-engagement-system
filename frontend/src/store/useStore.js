import { create } from 'zustand';

const useStore = create((set) => ({
  candidates: [],
  setCandidates: (candidates) => set({ candidates }),
  
  toasts: [],
  addToast: (message, type = 'info') => {
    const id = Date.now();
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }]
    }));
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id)
      }));
    }, 4000);
  },
  
  isAddModalOpen: false,
  setAddModalOpen: (isOpen) => set({ isAddModalOpen: isOpen }),

  recruiter: (() => {
    const stored = JSON.parse(localStorage.getItem('recruiter'));
    const token = localStorage.getItem('token');
    if (stored && token) {
      return { ...stored, isLoggedIn: true };
    }
    return {
      name: 'Sign In',
      email: '',
      role: 'Recruiter Mode',
      isLoggedIn: false
    };
  })(),

  setRecruiter: (data) => {
    const updated = { ...data, isLoggedIn: true };
    localStorage.setItem('recruiter', JSON.stringify(updated));
    if (data.token) localStorage.setItem('token', data.token);
    set({ recruiter: updated });
  },

  logout: () => {
    localStorage.removeItem('recruiter');
    localStorage.removeItem('token');
    set({ 
      recruiter: { name: 'Sign In', email: '', role: 'Recruiter Mode', isLoggedIn: false } 
    });
  },

  isLoginModalOpen: false,
  setLoginModalOpen: (isOpen) => set({ isLoginModalOpen: isOpen }),
}));

export default useStore;
