/*
 * One-time migration script: ports the budget-expenditure module from the
 * Next.js prototype into this React project under `src/features/<feature>/`.
 *
 * Source : ../../prototype/src/components/budget-expenditure
 *          ../../prototype/src/data/budget-expenditure
 * Target : src/features/budget-expenditure/components
 *          src/features/budget-expenditure/data
 *          src/features/budget-expenditure/components/primitives  (shadcn)
 *
 * For every file:
 *   1. Read bytes as UTF-8 (no PowerShell roundtrip → emoji preserved)
 *   2. Strip the Next.js-specific edges (`use client`, `next/link`,
 *      `next/dynamic` lottie shim, `next/navigation` → react-router-dom)
 *   3. Run esbuild transform to drop TypeScript syntax (jsx is preserved)
 *   4. Rewrite `@/` import paths for the new feature layout
 *   5. Write output as UTF-8 without BOM
 *
 * Run from `budget/frontend/`:  node scripts/restructure-budget-expenditure.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const prototypeRoot = path.resolve(projectRoot, '../../prototype/src');

const featureDst = path.join(projectRoot, 'src/features/budget-expenditure');

const moves = [
    {
        from: path.join(prototypeRoot, 'components/budget-expenditure'),
        to: path.join(featureDst, 'components'),
    },
    {
        from: path.join(prototypeRoot, 'data/budget-expenditure'),
        to: path.join(featureDst, 'data'),
    },
];

// Old shadcn primitives we already wrote – just relocate (no esbuild)
const primitivesFrom = path.join(projectRoot, 'src/components/be-ui');
const primitivesTo = path.join(featureDst, 'components/primitives');

const importRewrites = [
    [/@\/components\/ui\//g, '@/features/budget-expenditure/components/primitives/'],
    [/@\/components\/be-ui\//g, '@/features/budget-expenditure/components/primitives/'],
    [/@\/data\/budget-expenditure\//g, '@/features/budget-expenditure/data/'],
    [/@\/components\/budget-expenditure\//g, '@/features/budget-expenditure/components/'],
];

// Replacements applied to TSX source before TypeScript stripping.
const sourceRewrites = [
    // 1. Drop the Next.js client directive
    [/^['"]use client['"];\s*\r?\n/m, ''],
    // 2. next/link → react-router-dom Link, plus rename href→to
    [/import\s+Link\s+from\s+['"]next\/link['"];/g, "import { Link } from 'react-router-dom';"],
    [/<Link\s+href=/g, '<Link to='],
    // 3. next/navigation → react-router-dom useNavigate
    [/from\s+['"]next\/navigation['"]/g, "from 'react-router-dom'"],
    [/import\s+\{\s*useRouter\s*\}\s+from\s+['"]react-router-dom['"];/g, "import { useNavigate } from 'react-router-dom';"],
    [/const\s+router\s*=\s*useRouter\(\)/g, 'const navigate = useNavigate()'],
    [/router\.push\(/g, 'navigate('],
    [/router\.replace\(/g, 'navigate('],
    [/router\.back\(\)/g, 'navigate(-1)'],
    // 4. Replace next/dynamic + lottie loader with a no-op stub. The lottie
    //    animation is purely decorative and is not bundled in this React port.
    [
        /import dynamic from ['"]next\/dynamic['"];\s*\r?\nconst DotLottiePlayer = dynamic\([\s\S]*?\);/m,
        '// Lottie animation is intentionally stubbed in the React port.\nconst DotLottiePlayer = () => null;',
    ],
    // 5. Drop type-only imports we never need
    [/^\s*import\s+\{[^}]*\}\s+from\s+['"]\.\/types['"];\s*\r?\n/gm, ''],
    [/^\s*import\s+\{[^}]*\}\s+from\s+['"]@\/data\/budget-expenditure\/types['"];\s*\r?\n/gm, ''],
];

function rewrite(code, rules) {
    for (const [pattern, replacement] of rules) {
        code = code.replace(pattern, replacement);
    }
    return code;
}

function ensureDir(dir) {
    fs.mkdirSync(dir, { recursive: true });
}

function transformAndWrite(srcPath, dstPath) {
    const raw = fs.readFileSync(srcPath, 'utf8');
    const ext = path.extname(srcPath);

    let code = rewrite(raw, sourceRewrites);
    let outExt = ext;

    if (ext === '.tsx' || ext === '.ts') {
        const out = esbuild.transformSync(code, {
            loader: ext === '.tsx' ? 'tsx' : 'ts',
            jsx: 'preserve',
            target: 'esnext',
            charset: 'utf8',
        });
        code = out.code;
        outExt = ext === '.tsx' ? '.jsx' : '.js';
    }

    code = rewrite(code, importRewrites);
    const finalDst = dstPath.replace(/\.(tsx|ts)$/, outExt);
    ensureDir(path.dirname(finalDst));
    fs.writeFileSync(finalDst, code, { encoding: 'utf8' });
}

function processTree(srcDir, dstDir) {
    if (!fs.existsSync(srcDir)) return;
    for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
        const srcPath = path.join(srcDir, entry.name);
        const dstPath = path.join(dstDir, entry.name);
        if (entry.isDirectory()) {
            processTree(srcPath, dstPath);
        } else {
            transformAndWrite(srcPath, dstPath);
        }
    }
}

if (fs.existsSync(featureDst)) {
    fs.rmSync(featureDst, { recursive: true, force: true });
}

for (const { from, to } of moves) {
    processTree(from, to);
}

if (fs.existsSync(primitivesFrom)) {
    ensureDir(primitivesTo);
    for (const f of fs.readdirSync(primitivesFrom)) {
        const code = fs.readFileSync(path.join(primitivesFrom, f), 'utf8');
        fs.writeFileSync(path.join(primitivesTo, f), rewrite(code, importRewrites), { encoding: 'utf8' });
    }
}

console.log('Restructure complete →', featureDst);
