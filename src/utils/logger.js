/**
 * Sistema de Logger
 * 
 * Gerencia os logs da aplicação
 */

const fs = require('fs');
const path = require('path');

class Logger {
    constructor() {
        this.logDir = path.join(process.cwd(), 'logs');
        this.ensureLogDirectory();
    }
    
    ensureLogDirectory() {
        if (!fs.existsSync(this.logDir)) {
            fs.mkdirSync(this.logDir, { recursive: true });
        }
    }
    
    formatMessage(level, message, error = null) {
        const timestamp = new Date().toISOString();
        let logMessage = `[${timestamp}] ${level.toUpperCase()}: ${message}`;
        
        if (error) {
            logMessage += `\nError: ${error.message}`;
            if (error.stack) {
                logMessage += `\nStack: ${error.stack}`;
            }
        }
        
        return logMessage;
    }
    
    writeToFile(level, message) {
        const date = new Date().toISOString().split('T')[0];
        const fileName = `${date}.log`;
        const filePath = path.join(this.logDir, fileName);
        
        fs.appendFileSync(filePath, message + '\n');
    }
    
    info(message, data = null) {
        const logMessage = this.formatMessage('INFO', message);
        console.log(`ℹ️ ${message}`);
        
        if (data) {
            console.log('Data:', data);
        }
        
        this.writeToFile('INFO', logMessage + (data ? `\nData: ${JSON.stringify(data)}` : ''));
    }
    
    error(message, error = null) {
        const logMessage = this.formatMessage('ERROR', message, error);
        console.error(`❌ ${message}`);
        
        if (error) {
            console.error('Error:', error);
        }
        
        this.writeToFile('ERROR', logMessage);
    }
    
    warn(message, data = null) {
        const logMessage = this.formatMessage('WARN', message);
        console.warn(`⚠️ ${message}`);
        
        if (data) {
            console.warn('Data:', data);
        }
        
        this.writeToFile('WARN', logMessage + (data ? `\nData: ${JSON.stringify(data)}` : ''));
    }
    
    debug(message, data = null) {
        if (process.env.NODE_ENV !== 'production') {
            const logMessage = this.formatMessage('DEBUG', message);
            console.debug(`🐛 ${message}`);
            
            if (data) {
                console.debug('Data:', data);
            }
            
            this.writeToFile('DEBUG', logMessage + (data ? `\nData: ${JSON.stringify(data)}` : ''));
        }
    }
}

module.exports = new Logger();