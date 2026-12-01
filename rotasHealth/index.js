import { Router } from 'express';
import bd from '../bd.js';

const router = Router();

router.get('/', function (req, res) {

    bd.query('SELECT 1', function (erro) {

        if (erro) {
            return res.status(503).json({
                status: 'DOWN',
                database: 'DOWN'
            });
        }

        return res.status(200).json({
            status: 'UP',
            database: 'UP'
        });
    });
});

export default router;