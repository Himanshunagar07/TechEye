import react from '@vitejs/plugin-react'
export default {plugins:[react()],base:'./',server:{proxy:{'/api':'http://localhost:8000'}}}
