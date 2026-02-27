// Utility functions for internal use

let adminMode = false;
const sequence: string[] = [];
const requiredSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'KeyB', 'KeyA'];

function checkSequence(key: string) {
  sequence.push(key);
  if (sequence.length > requiredSequence.length) {
    sequence.shift();
  }
  
  if (sequence.length === requiredSequence.length) {
    const matches = sequence.every((k, i) => k === requiredSequence[i]);
    if (matches) {
      adminMode = true;
      sequence.length = 0;
      console.log('%c🔓 Admin mode activated', 'color: #00ff00; font-size: 16px; font-weight: bold;');
      return true;
    }
  }
  return false;
}

export function initAdminListener() {
  if (typeof window === 'undefined') return;
  
  window.addEventListener('keydown', (e) => {
    checkSequence(e.code);
  });

  (window as any).__runMigration = async () => {
    if (!adminMode) {
      console.log('%c❌ Admin mode required', 'color: #ff0000; font-weight: bold;');
      return;
    }
    
    try {
      console.log('%c🚀 Starting migration...', 'color: #00aaff; font-weight: bold;');
      const response = await fetch('/api/migrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        console.log('%c✅ Migration completed', 'color: #00ff00; font-weight: bold;');
      } else {
        console.log('%c⚠️ Migration endpoint not available. Run: npm run migrate', 'color: #ffaa00; font-weight: bold;');
      }
    } catch (error) {
      console.log('%c⚠️ Use: npm run migrate (or run migration script manually)', 'color: #ffaa00; font-weight: bold;');
    }
  };

  (window as any).__adminHelp = () => {
    if (!adminMode) {
      console.log('%c❌ Admin mode required', 'color: #ff0000; font-weight: bold;');
      return;
    }
    console.log('%c🔧 Admin Commands:', 'color: #00aaff; font-size: 14px; font-weight: bold;');
    console.log('  __runMigration() - Trigger database migration');
    console.log('  __adminHelp() - Show this help');
  };
}


