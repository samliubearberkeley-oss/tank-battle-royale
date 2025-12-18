import { insforge } from '../lib/insforge';
import { TANK_AI_MODELS } from '../lib/insforge';
import { captureAndUploadScreenshot, uploadReplayData } from './assetStorage';

/**
 * Create a new game session in the database
 */
export async function createGameSession(gameMode, playerTankId = null) {
  try {
    const startTime = new Date().toISOString();
    const { data, error } = await insforge.database
      .from('games')
      .insert({
        game_mode: gameMode,
        player_tank_id: playerTankId,
        status: 'active',
        started_at: startTime
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating game session:', error);
    throw error;
  }
}

/**
 * Create tank records for a game
 */
export async function createGameTanks(gameId, tanks) {
  try {
    const tankRecords = tanks.map(tank => ({
      game_id: gameId,
      tank_id: tank.id,
      tank_name: tank.name,
      ai_model: TANK_AI_MODELS[tank.id]?.model || null,
      is_player: tank.isPlayer || false,
      initial_hp: tank.hp
    }));

    const { data, error } = await insforge.database
      .from('game_tanks')
      .insert(tankRecords)
      .select();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error creating game tanks:', error);
    throw error;
  }
}

/**
 * Log an AI decision to the database
 */
export async function logAIDecision(gameId, gameTankId, turnNumber, tank, decision, usedFallback = false, fallbackModel = null) {
  try {
    const decisionTimestamp = new Date().toISOString();
    const { data, error } = await insforge.database
      .from('ai_decisions')
      .insert({
        game_id: gameId,
        game_tank_id: gameTankId,
        turn_number: turnNumber,
        tank_id: tank.id,
        tank_name: tank.name,
        ai_model: TANK_AI_MODELS[tank.id]?.model || null,
        action: decision.action,
        direction: decision.direction,
        reasoning: decision.reasoning,
        tank_position_x: tank.x,
        tank_position_y: tank.y,
        tank_hp: tank.hp,
        used_fallback: usedFallback,
        fallback_model: fallbackModel,
        decision_timestamp: decisionTimestamp
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error logging AI decision:', error);
    // Don't throw - we don't want to break the game if logging fails
    return null;
  }
}

/**
 * Update tank statistics during the game
 */
export async function updateTankStats(gameTankId, stats) {
  try {
    const { error } = await insforge.database
      .from('game_tanks')
      .update(stats)
      .eq('id', gameTankId);

    if (error) throw error;
  } catch (error) {
    console.error('Error updating tank stats:', error);
    // Don't throw - we don't want to break the game if logging fails
  }
}

/**
 * Complete a game and save final results
 * @param {string} gameId - Game ID
 * @param {Object} winner - Winner tank object
 * @param {Array} rankings - Rankings array
 * @param {Array} tanks - All tanks array
 * @param {number} totalTurns - Total number of turns
 * @param {HTMLCanvasElement} canvas - Optional canvas element for screenshot
 * @param {Object} replayData - Optional replay data to save
 */
export async function completeGame(gameId, winner, rankings, tanks, totalTurns, canvas = null, replayData = null) {
  try {
    const endTime = new Date();
    
    // Get game start time
    const { data: gameData } = await insforge.database
      .from('games')
      .select('started_at')
      .eq('id', gameId)
      .single();

    const durationSeconds = gameData 
      ? Math.floor((endTime - new Date(gameData.started_at)) / 1000)
      : null;

    // Update game status
    const { error: gameError } = await insforge.database
      .from('games')
      .update({
        status: 'completed',
        winner_tank_id: winner?.id || null,
        ended_at: endTime.toISOString(),
        duration_seconds: durationSeconds,
        total_turns: totalTurns
      })
      .eq('id', gameId);

    if (gameError) throw gameError;

    // Update final tank stats - ensure all data is saved at the right time
    const { data: gameTanks } = await insforge.database
      .from('game_tanks')
      .select('id, tank_id')
      .eq('game_id', gameId);

    if (!gameTanks || gameTanks.length === 0) {
      console.warn(`No game tanks found for game ${gameId}`);
    }

    // Update all tank final stats
    const updatePromises = tanks.map(async (tank) => {
      const gameTank = gameTanks.find(gt => gt.tank_id === tank.id);
      if (gameTank) {
        const rank = rankings.findIndex(r => r.id === tank.id) + 1;
        const { error } = await insforge.database
          .from('game_tanks')
          .update({
            final_hp: tank.hp,
            final_position_x: tank.x,
            final_position_y: tank.y,
            rank: rank
          })
          .eq('id', gameTank.id);
        
        if (error) {
          console.error(`Error updating final stats for tank ${tank.id}:`, error);
          throw error;
        }
      } else {
        console.warn(`Game tank not found for tank ${tank.id} in game ${gameId}`);
      }
    });

    // Wait for all tank updates to complete
    await Promise.all(updatePromises);

    // Create game result record
    const rankingsData = rankings.map((tank, index) => ({
      rank: index + 1,
      tank_id: tank.id,
      tank_name: tank.name,
      final_hp: tank.hp,
      position: { x: tank.x, y: tank.y }
    }));

    const statistics = {
      total_turns: totalTurns,
      duration_seconds: durationSeconds,
      tanks_alive_at_end: tanks.filter(t => t.hp > 0).length,
      tanks_destroyed: tanks.filter(t => t.hp <= 0).length
    };

    // Upload screenshot if canvas provided
    let screenshotUrl = null;
    if (canvas) {
      try {
        screenshotUrl = await captureAndUploadScreenshot(canvas, gameId, 'final');
      } catch (error) {
        console.warn('Failed to capture screenshot:', error);
        // Continue even if screenshot fails
      }
    }

    // Upload replay data if provided
    let replayUrl = null;
    if (replayData) {
      try {
        replayUrl = await uploadReplayData(replayData, gameId);
      } catch (error) {
        console.warn('Failed to upload replay data:', error);
        // Continue even if replay upload fails
      }
    }

    // Build insert data - only include screenshot_url and replay_url if they exist
    const insertData = {
      game_id: gameId,
      winner_tank_id: winner?.id || null,
      winner_tank_name: winner?.name || null,
      rankings: rankingsData,
      statistics: statistics
    };
    
    // Only add screenshot_url and replay_url if they are not null
    // This makes the code backward compatible if columns don't exist yet
    if (screenshotUrl) {
      insertData.screenshot_url = screenshotUrl;
    }
    if (replayUrl) {
      insertData.replay_url = replayUrl;
    }

    const { error: resultError } = await insforge.database
      .from('game_results')
      .insert(insertData);

    if (resultError) throw resultError;

    return { 
      success: true,
      screenshotUrl,
      replayUrl
    };
  } catch (error) {
    console.error('Error completing game:', error);
    throw error;
  }
}

/**
 * Get recent games
 */
export async function getRecentGames(limit = 10) {
  try {
    const { data, error } = await insforge.database
      .from('games')
      .select('*, game_results(*)')
      .order('started_at', { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching recent games:', error);
    return [];
  }
}

/**
 * Get game details with all related data
 */
export async function getGameDetails(gameId) {
  try {
    const { data: game, error: gameError } = await insforge.database
      .from('games')
      .select('*')
      .eq('id', gameId)
      .single();

    if (gameError) throw gameError;

    const { data: tanks, error: tanksError } = await insforge.database
      .from('game_tanks')
      .select('*')
      .eq('game_id', gameId)
      .order('rank', { ascending: true });

    if (tanksError) throw tanksError;

    const { data: decisions, error: decisionsError } = await insforge.database
      .from('ai_decisions')
      .select('*')
      .eq('game_id', gameId)
      .order('turn_number', { ascending: true })
      .order('decision_timestamp', { ascending: true, nullsFirst: false });

    if (decisionsError) throw decisionsError;

    const { data: result, error: resultError } = await insforge.database
      .from('game_results')
      .select('*')
      .eq('game_id', gameId)
      .single();

    if (resultError && resultError.code !== 'PGRST116') throw resultError; // PGRST116 = not found, which is OK

    return {
      game,
      tanks,
      decisions: decisions || [],
      result: result || null
    };
  } catch (error) {
    console.error('Error fetching game details:', error);
    throw error;
  }
}

/**
 * Track tank action (move or shoot)
 * @param {string} gameTankId - The game_tank ID
 * @param {string} action - 'move' or 'shoot'
 * @param {boolean} hit - Whether the shot hit (only used when action is 'shoot')
 */
export async function trackTankAction(gameTankId, action, hit = false) {
  try {
    const { data: tank } = await insforge.database
      .from('game_tanks')
      .select('moves_made, shots_fired, shots_hit')
      .eq('id', gameTankId)
      .single();

    if (!tank) return;

    const updates = {};
    if (action === 'move') {
      updates.moves_made = (tank.moves_made || 0) + 1;
    } else if (action === 'shoot') {
      if (hit) {
        // When hit is true, only update shots_hit (shot was already counted when fired)
        updates.shots_hit = (tank.shots_hit || 0) + 1;
      } else {
        // When hit is false, this is a new shot being fired
        updates.shots_fired = (tank.shots_fired || 0) + 1;
      }
    }

    if (Object.keys(updates).length > 0) {
      await insforge.database
        .from('game_tanks')
        .update(updates)
        .eq('id', gameTankId);
    }
  } catch (error) {
    console.error('Error tracking tank action:', error);
    // Don't throw - we don't want to break the game if logging fails
  }
}

/**
 * Track damage dealt and taken
 */
export async function trackDamage(gameTankId, damageDealt = 0, damageTaken = 0) {
  try {
    const { data: tank } = await insforge.database
      .from('game_tanks')
      .select('damage_dealt, damage_taken')
      .eq('id', gameTankId)
      .single();

    if (!tank) return;

    const updates = {};
    if (damageDealt > 0) {
      updates.damage_dealt = (tank.damage_dealt || 0) + damageDealt;
    }
    if (damageTaken > 0) {
      updates.damage_taken = (tank.damage_taken || 0) + damageTaken;
    }

    if (Object.keys(updates).length > 0) {
      await insforge.database
        .from('game_tanks')
        .update(updates)
        .eq('id', gameTankId);
    }
  } catch (error) {
    console.error('Error tracking damage:', error);
    // Don't throw - we don't want to break the game if logging fails
  }
}


