const crypto = require('crypto-js');
const { pool } = require('../config/database');

class BlockchainSimulator {
  constructor() {
    this.genesisHash = process.env.GENESIS_HASH || '0000000000000000000000000000000000000000000000000000000000000000';
  }

  createHash(data) {
    return crypto.SHA256(JSON.stringify(data)).toString();
  }

  async getLastBlockHash() {
    try {
      const result = await pool.query(
        'SELECT hash FROM process_history ORDER BY block_index DESC, timestamp DESC LIMIT 1'
      );
      
      return result.rows.length > 0 ? result.rows[0].hash : this.genesisHash;
    } catch (error) {
      console.error('Error getting last block hash:', error);
      return this.genesisHash;
    }
  }

  async getNextBlockIndex() {
    try {
      const result = await pool.query(
        'SELECT COALESCE(MAX(block_index), 0) + 1 as next_index FROM process_history'
      );
      
      return result.rows[0].next_index;
    } catch (error) {
      console.error('Error getting next block index:', error);
      return 1;
    }
  }

  async createBlock(processId, stepId, action, previousData, newData) {
    try {
      const previousHash = await this.getLastBlockHash();
      const blockIndex = await this.getNextBlockIndex();
      const timestamp = new Date().toISOString();

      const blockData = {
        process_id: processId,
        step_id: stepId,
        action,
        previous_data: previousData,
        new_data: newData,
        previous_hash: previousHash,
        block_index: blockIndex,
        timestamp
      };

      // Generate hash for this block
      const hash = this.createHash(blockData);

      // Insert into database
      const result = await pool.query(`
        INSERT INTO process_history 
        (process_id, step_id, action, previous_data, new_data, hash, previous_hash, block_index, timestamp)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `, [
        processId,
        stepId,
        action,
        JSON.stringify(previousData),
        JSON.stringify(newData),
        hash,
        previousHash,
        blockIndex,
        timestamp
      ]);

      return {
        success: true,
        block: result.rows[0],
        hash
      };

    } catch (error) {
      console.error('Error creating block:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async validateChain() {
    try {
      const result = await pool.query(
        'SELECT * FROM process_history ORDER BY block_index ASC, timestamp ASC'
      );

      const blocks = result.rows;
      
      if (blocks.length === 0) {
        return { valid: true, message: 'Empty blockchain' };
      }

      if (blocks[0].previous_hash !== this.genesisHash) {
        return { 
          valid: false, 
          message: `First block should reference genesis hash. Expected: ${this.genesisHash}, Got: ${blocks[0].previous_hash}` 
        };
      }

      for (let i = 0; i < blocks.length; i++) {
        const currentBlock = blocks[i];
        
        const blockData = {
          process_id: currentBlock.process_id,
          step_id: currentBlock.step_id,
          action: currentBlock.action,
          previous_data: currentBlock.previous_data,
          new_data: currentBlock.new_data,
          previous_hash: currentBlock.previous_hash,
          block_index: currentBlock.block_index,
          timestamp: currentBlock.timestamp
        };

        const calculatedHash = this.createHash(blockData);
        if (calculatedHash !== currentBlock.hash) {
          return { 
            valid: false, 
            message: `Block ${i + 1} has invalid hash. Expected: ${calculatedHash}, Got: ${currentBlock.hash}` 
          };
        }

        if (i > 0 && currentBlock.previous_hash !== blocks[i - 1].hash) {
          return { 
            valid: false, 
            message: `Block ${i + 1} has incorrect previous hash. Expected: ${blocks[i - 1].hash}, Got: ${currentBlock.previous_hash}` 
          };
        }
      }

      return { valid: true, message: 'Blockchain is valid', totalBlocks: blocks.length };

    } catch (error) {
      console.error('Error validating chain:', error);
      return { valid: false, message: `Validation error: ${error.message}` };
    }
  }

  async getProcessChain(processId) {
    try {
      const result = await pool.query(`
        SELECT ph.*, bp.name as process_name, ps.step_name
        FROM process_history ph
        LEFT JOIN business_processes bp ON ph.process_id = bp.id
        LEFT JOIN process_steps ps ON ph.step_id = ps.id
        WHERE ph.process_id = $1
        ORDER BY ph.block_index ASC, ph.timestamp ASC
      `, [processId]);

      return {
        success: true,
        chain: result.rows
      };
    } catch (error) {
      console.error('Error getting process chain:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new BlockchainSimulator();