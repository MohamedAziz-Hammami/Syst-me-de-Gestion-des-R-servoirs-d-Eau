/**
 * Voice Command Processor
 * Handles natural language processing and command execution
 */

import { reservoirApi } from './api';
import { simulationApi } from './simulationApi';

export interface VoiceCommand {
    intent: string;
    parameters: {
        reservoirName?: string;
        action?: string;
        value?: number;
    };
    confidence: number;
}

export class VoiceCommandProcessor {
    // Intent detection patterns - SIMPLIFIED for easy voice commands
    private static intentPatterns = {
        greeting: /^(hello|hi|hey)/i,

        // Simple patterns - just say the action and name
        create: /^(create|make|add)\s+([a-zA-Z0-9\s]+)/i,
        delete: /^(delete|remove)\s+([a-zA-Z0-9\s]+)/i,
        info: /^(status|info|check)\s+([a-zA-Z0-9\s]+)/i,
        list: /^(list|show)\s*(tanks?|reservoirs?|all)?/i,

        // Simplified inflow/outflow - "inflow tank a" or "inflow tank a 500"
        simulate_in_simple: /^(inflow|fill|add)\s+([a-zA-Z0-9\s]+?)(?:\s+(\d+))?/i,
        simulate_out_simple: /^(outflow|drain|remove)\s+([a-zA-Z0-9\s]+?)(?:\s+(\d+))?/i,

        help: /^(help|commands)/i,
        goodbye: /^(goodbye|bye|exit|stop)/i,
    };

    /**
     * Process voice command and extract intent
     */
    static processCommand(transcript: string): VoiceCommand {
        const cleanTranscript = transcript.trim().toLowerCase();

        // Check each intent pattern
        for (const [intent, pattern] of Object.entries(this.intentPatterns)) {
            const match = cleanTranscript.match(pattern);
            if (match) {
                return {
                    intent,
                    parameters: this.extractParameters(intent, match),
                    confidence: 0.9,
                };
            }
        }

        // No match found
        return {
            intent: 'unknown',
            parameters: {},
            confidence: 0.0,
        };
    }

    /**
     * Extract parameters from regex match
     */
    private static extractParameters(intent: string, match: RegExpMatchArray): any {
        const params: any = {};

        switch (intent) {
            case 'create':
                params.reservoirName = match[2]?.trim();
                break;
            case 'delete':
                params.reservoirName = match[2]?.trim();
                break;
            case 'info':
                params.reservoirName = match[2]?.trim();
                break;
            case 'simulate_in_simple':
                params.reservoirName = match[2]?.trim();
                params.action = 'entrée';
                params.volume = match[3] ? parseInt(match[3]) : undefined;
                break;
            case 'simulate_out_simple':
                params.reservoirName = match[2]?.trim();
                params.action = 'sortie';
                params.volume = match[3] ? parseInt(match[3]) : undefined;
                break;
        }

        return params;
    }

    /**
     * Execute command and return response
     */
    static async executeCommand(command: VoiceCommand): Promise<string> {
        try {
            switch (command.intent) {
                case 'greeting':
                    return "Hello! I'm AquaFlow. What would you like to do?";

                case 'help':
                    return "I can help you with: Create a reservoir, delete a reservoir, check status, add or remove water. For example, say 'inflow Tank A 500 liters' or 'create Tank B'.";

                case 'goodbye':
                    return "Goodbye! Say 'Hello AquaFlow' anytime you need me.";

                case 'create':
                    return await this.handleCreateReservoir(command.parameters.reservoirName!);

                case 'delete':
                    return await this.handleDeleteReservoir(command.parameters.reservoirName!);

                case 'info':
                    return await this.handleGetInfo(command.parameters.reservoirName!);

                case 'list':
                    return await this.handleListReservoirs();

                case 'simulate_in_simple':
                case 'simulate_out_simple':
                    return await this.handleSimulation(
                        command.parameters.reservoirName!,
                        command.parameters.action!,
                        command.parameters.volume
                    );

                default:
                    return "I didn't understand. Try 'help' to see what I can do.";
            }
        } catch (error: any) {
            console.error('Command execution error:', error);
            return `I encountered an error: ${error.message}. Please try again.`;
        }
    }

    /**
     * Handle create reservoir command
     */
    private static async handleCreateReservoir(name: string): Promise<string> {
        try {
            const newReservoir = {
                nom: name,
                capacite_max: 10000,
                niveau_actuel: 0,
                seuil_min: 2000,
                seuil_max: 9000,
                localisation: 'Created via voice assistant',
            };

            await reservoirApi.create(newReservoir);
            return `Created ${name} with 10,000 liters capacity.`;
        } catch (error: any) {
            return `Failed to create reservoir ${name}. ${error.message}`;
        }
    }

    /**
     * Handle delete reservoir command
     */
    private static async handleDeleteReservoir(name: string): Promise<string> {
        try {
            // Find reservoir by name
            const reservoirs = await reservoirApi.getAll();
            const reservoir = reservoirs.find(
                (r: any) => r.nom.toLowerCase() === name.toLowerCase()
            );

            if (!reservoir) {
                return `I couldn't find a reservoir named ${name}. Please check the name and try again.`;
            }

            await reservoirApi.delete(reservoir.id!);
            return `Deleted ${name}.`;
        } catch (error: any) {
            return `Failed to delete reservoir ${name}. ${error.message}`;
        }
    }

    /**
     * Handle get info command
     */
    private static async handleGetInfo(name: string): Promise<string> {
        try {
            const reservoirs = await reservoirApi.getAll();
            const reservoir = reservoirs.find(
                (r: any) => r.nom.toLowerCase() === name.toLowerCase()
            );

            if (!reservoir) {
                return `I couldn't find a reservoir named ${name}. Would you like me to list all available reservoirs?`;
            }

            const percentage = parseFloat(((reservoir.niveau_actuel / reservoir.capacite_max) * 100).toFixed(1));
            const status = percentage < 20 ? 'low' : percentage > 90 ? 'high' : 'normal';

            return `${reservoir.nom} is at ${percentage}% capacity. ${reservoir.niveau_actuel} of ${reservoir.capacite_max} liters. Status: ${status}.`;
        } catch (error: any) {
            return `Failed to get information about ${name}. ${error.message}`;
        }
    }

    /**
     * Handle list reservoirs command
     */
    private static async handleListReservoirs(): Promise<string> {
        try {
            const reservoirs = await reservoirApi.getAll();

            if (reservoirs.length === 0) {
                return "You don't have any reservoirs yet. Would you like to create one?";
            }

            const names = reservoirs.map((r: any) => r.nom).join(', ');
            return `You have ${reservoirs.length} reservoir${reservoirs.length > 1 ? 's' : ''}: ${names}.`;
        } catch (error: any) {
            return `Failed to list reservoirs. ${error.message}`;
        }
    }

    /**
     * Handle simulation command
     */
    private static async handleSimulation(name: string, action: string, volume?: number): Promise<string> {
        try {
            const reservoirs = await reservoirApi.getAll();
            const reservoir = reservoirs.find(
                (r: any) => r.nom.toLowerCase() === name.toLowerCase()
            );

            if (!reservoir) {
                return `Couldn't find ${name}. Check the name and try again.`;
            }

            // Calculate debit and duration based on volume if provided
            const debit = volume ? volume / 10 : 100; // If volume given, spread over 10 seconds
            const duree = volume ? 10 : 10;

            const fluxData = {
                type: action,
                debit: debit,
                duree: duree,
            };

            await simulationApi.applyFlux(reservoir.id, fluxData);

            const actionText = action === 'entrée' ? 'inflow' : 'outflow';
            const volumeText = volume ? ` of ${volume} liters` : '';
            return `Started ${actionText}${volumeText} for ${name}.`;
        } catch (error: any) {
            return `Failed to start simulation for ${name}. ${error.message}`;
        }
    }
}
