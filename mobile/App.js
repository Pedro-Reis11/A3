import React, { useEffect, useState } from 'react';
import {
    Alert, Linking, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

const cor = { fundo: '#eef4f3', branco: '#fff', texto: '#12302e', suave: '#526967', acao: '#09655c', borda: '#bbcecb', erro: '#9b2634' };
const viagemCampos = [
    ['destino', 'Destino'], ['data_inicio', 'Início (AAAA-MM-DD)'],
    ['data_fim', 'Fim (AAAA-MM-DD)'], ['orcamento', 'Orçamento estimado', 'decimal', '0'],
    ['descricao', 'Descrição']
];
const atividadeCampos = [
    ['titulo', 'Título'], ['data', 'Data (AAAA-MM-DD)'], ['horario', 'Horário (HH:MM)'],
    ['local', 'Local'], ['descricao', 'Descrição'], ['custo_estimado', 'Custo estimado (R$)', 'decimal']
];
const roupaCampos = [
    ['nome', 'Nome'], ['estilo', 'Estilo'], ['cor', 'Cor'], ['ocasiao', 'Ocasião'], ['clima', 'Clima']
];
const secoes = ['Viagens', 'Roteiro', 'Atividades', 'Malas', 'Guarda-roupa', 'Orçamento'];

function Botao({ titulo, onPress, secundario = false, ocupado = false }) {
    return <Pressable accessibilityRole="button" onPress={onPress} disabled={ocupado}
        style={[s.botao, secundario && s.botaoSecundario, ocupado && s.desabilitado]}>
        <Text style={[s.botaoTexto, secundario && s.botaoTextoSecundario]}>{titulo}</Text>
    </Pressable>;
}

function Campo({ titulo, valor, alterar, tipo }) {
    return <View style={s.campo}>
        <Text style={s.rotulo}>{titulo}</Text>
        <TextInput accessibilityLabel={titulo} style={s.input} value={valor}
            onChangeText={alterar} autoCapitalize={tipo === 'url' ? 'none' : 'sentences'}
            keyboardType={tipo === 'decimal' ? 'decimal-pad' : tipo === 'numero' ? 'number-pad' : tipo === 'url' ? 'url' : 'default'} />
    </View>;
}

function Escolhas({ itens, selecionado, selecionar, rotulo }) {
    return <View style={s.linha}>
        {itens.map(item => {
            const marcado = String(item.id) === String(selecionado);
            return <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected: marcado }}
                onPress={() => selecionar(item)} style={[s.opcao, marcado && s.opcaoAtiva]}>
                <Text style={[s.rotulo, marcado && s.botaoTexto]}>{rotulo(item)}</Text>
            </Pressable>;
        })}
    </View>;
}

function PedirConexao({ conectar }) {
    const [entrada, setEntrada] = useState(process.env.EXPO_PUBLIC_API_URL || (Platform.OS === 'web' ? 'http://localhost:3000' : ''));
    const [erro, setErro] = useState('');
    const [ocupado, setOcupado] = useState(false);
    const url = entrada.trim().replace(/\/+$/, '');
    const urlValida = /^https?:\/\/[^\s/]+(?:\/[^\s]*)?$/.test(url);
    const paginaDoApk = urlValida ? url + '/instalar/' : null;

    function testar() {
        if (!urlValida) {
            return setErro('Informe a URL da API, incluindo http:// ou https://.');
        }
        setOcupado(true);
        setErro('');
        requisitar(url, '/health').then(() => conectar(url)).catch(err => setErro(err.message))
            .finally(() => setOcupado(false));
    }
    function abrirPaginaDoApk() {
        if (!paginaDoApk) return setErro('Informe o endereço da API para abrir a página de download.');
        Linking.openURL(paginaDoApk).catch(() => setErro('Não foi possível abrir a página de download do APK.'));
    }

    return <View style={s.cartao}>
        <Text style={s.titulo}>Conectar à API</Text>
        <Text style={s.texto}>Use o endereço do backend A3. Exemplo na rede Wi-Fi do computador: http://192.168.1.10:3000</Text>
        <Campo titulo="Endereço da API" valor={entrada} alterar={setEntrada} tipo="url" />
        <Botao titulo={ocupado ? 'Conectando…' : 'Conectar'} onPress={testar} ocupado={ocupado} />
        {Platform.OS === 'web' && paginaDoApk
            ? <Text accessibilityRole="link" href={paginaDoApk} hrefAttrs={{ target: '_blank', rel: 'noopener noreferrer' }}
                style={s.linkApk}>Baixar APK para Android</Text>
            : <Text accessibilityRole="link" onPress={abrirPaginaDoApk}
                style={s.linkApk}>Baixar APK para Android</Text>}
        {!!erro && <Text accessibilityRole="alert" style={s.erro}>{erro}</Text>}
    </View>;
}

function requisitar(url, rota, metodo = 'GET', dados) {
    const controle = new AbortController();
    const espera = setTimeout(() => controle.abort(), rota.endsWith('/gerar') ? 180000 : 15000);
    return fetch(url + rota, {
        method: metodo, signal: controle.signal,
        headers: dados === undefined ? {} : { 'Content-Type': 'application/json' },
        body: dados === undefined ? undefined : JSON.stringify(dados)
    }).catch(() => {
        throw new Error('Não foi possível conectar à API. Confira o endereço e a rede.');
    }).then(resposta => {
        if (resposta.status === 204) return null;
        return resposta.json().catch(() => null).then(json => {
            if (!resposta.ok || (json === null && rota === '/health')) {
                const mensagem = json?.mensagem || json?.erro || json?.msg_erro || 'Falha na API (HTTP ' + resposta.status + ').';
                throw new Error([mensagem, ...(Array.isArray(json?.detalhes) ? json.detalhes : [])].join(' '));
            }
            return json;
        });
    }).finally(() => clearTimeout(espera));
}

function Crud({ url, rota, campos, singular, titulo, resumo, roupas, extras, bloqueado = [], onChange }) {
    const [registros, setRegistros] = useState([]);
    const [edicao, setEdicao] = useState(null);
    const [erro, setErro] = useState('');
    const [ocupado, setOcupado] = useState(true);
    const [carregou, setCarregou] = useState(false);

    function carregar() {
        return requisitar(url, rota).then(lista => {
            setRegistros(lista);
            setCarregou(true);
        });
    }

    function executar(acao) {
        setOcupado(true);
        setErro('');
        return Promise.resolve().then(acao).catch(err => setErro(err.message)).finally(() => setOcupado(false));
    }

    useEffect(() => { executar(carregar); }, [url, rota]);

    function iniciar(registro = {}) {
        const dados = Object.fromEntries(campos.map(([chave, , tipo, padrao]) => {
            let valor = String(registro[chave] ?? padrao ?? '');
            if (chave.startsWith('data')) {
                valor = chave === 'data_despesa' || chave === 'data' || rota === '/viagens'
                    ? valor.slice(0, 10) : valor;
            }
            return [chave, valor];
        }));
        if (roupas) {
            dados.itens = Object.fromEntries((registro.itens || []).map(item => [item.roupa_id, String(item.quantidade)]));
        }
        setEdicao({ id: registro.id, dados });
    }

    function salvar() {
        executar(() => {
            const dados = { ...edicao.dados };
            for (const [chave, , tipo] of campos) {
                if (tipo === 'decimal' && dados[chave] !== '') dados[chave] = dados[chave].replace(',', '.');
            }
            if (roupas) {
                dados.itens = Object.entries(dados.itens)
                    .filter(([, quantidade]) => quantidade !== '' && quantidade !== '0')
                    .map(([roupa_id, quantidade]) => ({ roupa_id: Number(roupa_id), quantidade: Number(quantidade) }));
            }
            const destino = edicao.id ? rota + '/' + edicao.id : rota;
            return requisitar(url, destino, edicao.id ? 'PUT' : 'POST', dados).then(() => {
                setEdicao(null);
                return carregar();
            }).then(() => onChange?.());
        });
    }

    function excluir(registro) {
        const mensagem = 'Excluir ' + singular + '?';
        const nome = titulo(registro);

        function confirmarExclusao() {
            executar(() => requisitar(url, rota + '/' + registro.id, 'DELETE').then(() => {
                setEdicao(null);
                return carregar();
            }).then(() => onChange?.()));
        }

        if (Platform.OS === 'web') {
            if (window.confirm(mensagem + '\n' + nome)) confirmarExclusao();
            return;
        }

        Alert.alert(mensagem, nome, [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao }
        ]);
    }

    return <View style={s.grupo}>
        <View style={s.linha}>
            {!edicao && <Botao titulo={'Adicionar ' + singular} ocupado={ocupado} onPress={() => iniciar()} />}
            {extras?.(executar, () => carregar().then(() => onChange?.()), ocupado)}
            <Botao titulo="Atualizar lista" secundario ocupado={ocupado} onPress={() => executar(carregar)} />
        </View>
        {ocupado && <Text accessibilityLiveRegion="polite" style={s.texto}>Aguarde…</Text>}
        {!!erro && <Text accessibilityRole="alert" style={s.erro}>{erro}</Text>}
        {edicao && <View style={s.cartao}>
            <Text style={s.subtitulo}>{edicao.id ? 'Editar ' : 'Adicionar '}{singular}</Text>
            {campos.filter(([chave]) => !edicao.id || !bloqueado.includes(chave)).map(([chave, label, tipo]) =>
                <Campo key={chave} titulo={label} tipo={tipo} valor={edicao.dados[chave]}
                    alterar={valor => setEdicao(atual => ({ ...atual, dados: { ...atual.dados, [chave]: valor } }))} />)}
            {roupas?.length > 0 && <Text style={s.texto}>Informe a quantidade de cada peça que você quer levar.</Text>}
            {roupas?.map(roupa => <Campo key={roupa.id} titulo={roupa.nome} tipo="numero"
                valor={edicao.dados.itens[roupa.id] || ''}
                alterar={valor => setEdicao(atual => ({
                    ...atual, dados: { ...atual.dados, itens: { ...atual.dados.itens, [roupa.id]: valor } }
                }))} />)}
            <View style={s.linha}>
                <Botao titulo="Salvar" ocupado={ocupado} onPress={salvar} />
                <Botao titulo="Cancelar" ocupado={ocupado} secundario onPress={() => setEdicao(null)} />
            </View>
        </View>}
        {!ocupado && carregou && registros.length === 0 && <Text style={s.texto}>Nenhum registro cadastrado.</Text>}
        {registros.map(registro => <View key={registro.id} style={s.cartao}>
            <Text style={s.subtitulo}>{titulo(registro)}</Text>
            {resumo(registro).filter(Boolean).map((linha, i) => <Text key={i} style={s.texto}>{linha}</Text>)}
            <View style={s.linha}>
                <Botao titulo="Editar" ocupado={ocupado} secundario onPress={() => iniciar(registro)} />
                <Botao titulo="Excluir" ocupado={ocupado} secundario onPress={() => excluir(registro)} />
            </View>
        </View>)}
    </View>;
}

function Roteiro({ url, rota }) {
    const [roteiro, setRoteiro] = useState(null);
    const [atividades, setAtividades] = useState([]);
    const [ocupado, setOcupado] = useState(true);
    const [erro, setErro] = useState('');
    function carregar(gerar = false) {
        setOcupado(true);
        setErro('');
        return requisitar(url, rota + '/roteiro' + (gerar ? '/gerar' : ''), gerar ? 'POST' : 'GET')
            .then(dados => {
                setRoteiro(dados);
                return requisitar(url, rota + '/atividades');
            }).then(setAtividades).catch(err => setErro(err.message)).finally(() => setOcupado(false));
    }
    useEffect(() => { carregar(); }, [url, rota]);
    return <View style={s.grupo}>
        {!!erro && <Text accessibilityRole="alert" style={s.erro}>{erro}</Text>}
        {ocupado && <Text accessibilityLiveRegion="polite" style={s.texto}>Aguarde…</Text>}
        {roteiro ? <View style={s.cartao}>
            <Text style={s.subtitulo}>{roteiro.titulo}</Text>
            <Text style={s.texto}>{roteiro.descricao}</Text>
            <Text style={s.texto}>{roteiro.modelo} · Roteiro #{roteiro.id}</Text>
            {atividades.map(item => <Text style={s.texto} key={item.id}>{item.data} {item.horario?.slice(0, 5)} · {item.titulo}</Text>)}
        </View> : <Botao titulo="Gerar roteiro com IA" onPress={() => carregar(true)} ocupado={ocupado} />}
        <Botao titulo="Atualizar roteiro" secundario onPress={() => carregar()} ocupado={ocupado} />
    </View>;
}

function formatarValor(valor, moeda = 'BRL') {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: moeda }).format(Number(valor));
}

function somarValores(valores) {
    return valores.reduce((total, valor) => total + Math.round(Number(valor) * 100), 0) / 100;
}

const camposDespesa = [
    ['descricao', 'Descrição da despesa'], ['valor', 'Valor da despesa (R$)', 'decimal'],
    ['data_despesa', 'Data da despesa (AAAA-MM-DD)']
];
const novaDespesa = { descricao: '', valor: '', data_despesa: '', categoria_id: '' };

function Orcamento({ url, rota, viagem }) {
    const [roteiro, setRoteiro] = useState(null);
    const [atividades, setAtividades] = useState([]);
    const [despesas, setDespesas] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [despesa, setDespesa] = useState(null);
    const [ocupado, setOcupado] = useState(true);
    const [erro, setErro] = useState('');

    function executar(acao) {
        setOcupado(true);
        setErro('');
        return acao().catch(error => setErro(error.message)).finally(() => setOcupado(false));
    }

    function rotaDespesas(id) {
        return '/financeiro/roteiros/' + id + '/despesas';
    }

    useEffect(() => {
        executar(() => Promise.all([
            requisitar(url, rota + '/roteiro'), requisitar(url, rota + '/atividades')
        ]).then(([resultado, listaAtividades]) => {
            setRoteiro(resultado);
            setAtividades(listaAtividades);
            if (resultado) return requisitar(url, rotaDespesas(resultado.id)).then(setDespesas);
        }));
    }, [url, rota]);

    function abrirDespesa() {
        executar(() => requisitar(url, '/financeiro/categorias').then(lista => {
            setCategorias(lista);
            setDespesa(novaDespesa);
        }));
    }

    function salvarDespesa() {
        executar(() => requisitar(url, rotaDespesas(roteiro.id), 'POST', {
            ...despesa, valor: despesa.valor.trim().replace(',', '.')
        }).then(() => {
            setDespesa(null);
            return requisitar(url, rotaDespesas(roteiro.id)).then(setDespesas);
        }));
    }

    const planejado = roteiro?.preco ?? viagem.orcamento;
    const estimadas = atividades.filter(atividade => atividade.custo_estimado != null);
    const previsto = somarValores(estimadas.map(atividade => atividade.custo_estimado));
    const gasto = somarValores(despesas.filter(item => item.moeda === 'BRL').map(item => item.valor));
    const saldo = somarValores([planejado, -gasto]);

    return <View style={s.grupo}>
        {!!erro && <Text accessibilityRole="alert" style={s.erro}>{erro}</Text>}
        {ocupado && <Text accessibilityLiveRegion="polite" style={s.texto}>Aguarde…</Text>}
        {roteiro ? <>
            <View style={[s.cartao, s.resumoOrcamento]}>
                <Text style={s.resumoTexto}>Saldo disponível</Text>
                <Text style={s.saldoOrcamento}>{formatarValor(saldo)}</Text>
                <Text style={s.resumoTexto}>Planejado {formatarValor(planejado)} · Gasto {formatarValor(gasto)}</Text>
                <Text style={s.resumoTexto}>Total estimado das atividades {estimadas.length ? formatarValor(previsto) : 'Sem estimativas'}</Text>
            </View>
            <Text style={s.subtitulo}>Estimativa por atividade</Text>
            {atividades.length === 0 && <Text style={s.texto}>Nenhuma atividade cadastrada.</Text>}
            {atividades.map(item => <View key={item.id} style={s.cartao}>
                <Text style={s.rotulo}>{item.titulo}</Text>
                <Text style={s.texto}>{item.data} · {item.custo_estimado == null ? 'Sem estimativa' : formatarValor(item.custo_estimado)}</Text>
            </View>)}
            <View style={s.linha}>
                <Text style={s.subtitulo}>Despesas registradas</Text>
                {!despesa && <Botao titulo="Adicionar despesa" onPress={abrirDespesa} ocupado={ocupado} />}
            </View>
            {despesa && <View style={s.cartao}>
                <Text style={s.subtitulo}>Nova despesa</Text>
                {camposDespesa.map(([campo, label, tipo]) => <Campo key={campo} titulo={label} tipo={tipo}
                    valor={despesa[campo]} alterar={valor => setDespesa(anterior => ({ ...anterior, [campo]: valor }))} />)}
                <Text style={s.rotulo}>Categoria</Text>
                {categorias.length ? <Escolhas itens={categorias} selecionado={despesa.categoria_id} rotulo={item => item.nome}
                    selecionar={item => setDespesa(anterior => ({ ...anterior, categoria_id: item.id }))} />
                    : <Text style={s.texto}>Carregue as categorias do seed.sql para lançar despesas.</Text>}
                <View style={s.linha}>
                    <Botao titulo="Salvar despesa" onPress={salvarDespesa} ocupado={ocupado || !despesa.categoria_id} />
                    <Botao titulo="Cancelar" secundario onPress={() => setDespesa(null)} ocupado={ocupado} />
                </View>
            </View>}
            {despesas.length === 0 && <Text style={s.texto}>Nenhuma despesa registrada.</Text>}
            {despesas.map(item => <View key={item.id} style={s.cartao}>
                <Text style={s.rotulo}>{item.descricao} · {formatarValor(item.valor, item.moeda)}</Text>
                <Text style={s.texto}>{item.categoria} · {item.data_despesa}</Text>
            </View>)}
        </> : !ocupado && !erro && <Text style={s.texto}>Gere o roteiro desta viagem para ver o orçamento.</Text>}
    </View>;
}

function Painel({ url, desconectar }) {
    const [secao, setSecao] = useState('Viagens');
    const [viagens, setViagens] = useState([]);
    const [roupas, setRoupas] = useState([]);
    const [viagemId, setViagemId] = useState(null);
    const [erro, setErro] = useState('');
    const viagem = viagens.find(item => item.id === viagemId) || viagens[0];
    const rota = '/viagens/' + viagem?.id;

    function atualizarContexto() {
        return Promise.all([requisitar(url, '/viagens'), requisitar(url, '/guardaRoupa')])
            .then(([listaViagens, listaRoupas]) => {
                setViagens(listaViagens);
                setRoupas(listaRoupas);
                setErro('');
            }).catch(err => setErro(err.message));
    }
    useEffect(() => { atualizarContexto(); }, [url, secao]);

    const dependeDaViagem = ['Roteiro', 'Atividades', 'Malas', 'Orçamento'].includes(secao);
    return <View style={s.grupo}>
        <View style={s.linha}>
            <Text style={s.texto} selectable>{url}</Text>
            <Botao titulo="Trocar API" secundario onPress={desconectar} />
        </View>
        <Escolhas itens={secoes.map(id => ({ id }))} selecionado={secao} selecionar={item => setSecao(item.id)} rotulo={item => item.id} />
        <Text accessibilityRole="header" style={s.titulo}>{secao}</Text>
        {!!erro && <Text accessibilityRole="alert" style={s.erro}>{erro}</Text>}
        {dependeDaViagem && (viagem ? <Escolhas itens={viagens} selecionado={viagem.id}
            selecionar={item => setViagemId(item.id)} rotulo={item => item.destino + ' · ' + item.data_inicio.slice(0, 10)} />
            : <Text style={s.texto}>Cadastre uma viagem para começar.</Text>)}
        {secao === 'Viagens' && <Crud key="viagens" url={url} rota="/viagens" campos={viagemCampos}
            singular="viagem" titulo={r => r.destino} resumo={r => [r.data_inicio.slice(0, 10) + ' a ' + r.data_fim.slice(0, 10), r.descricao]}
            onChange={atualizarContexto} />}
        {secao === 'Roteiro' && viagem && <Roteiro key={rota} url={url} rota={rota} />}
        {secao === 'Atividades' && viagem && <Crud key={rota + '/atividades'} url={url} rota={rota + '/atividades'}
            singular="atividade" titulo={r => r.titulo}
            campos={atividadeCampos.map(campo => campo[0] === 'data' ? [...campo, null, viagem.data_inicio.slice(0, 10)] : campo)}
            resumo={r => [r.data + (r.horario ? ' · ' + r.horario.slice(0, 5) : ''), r.local, r.descricao, r.origem === 'ia' ? 'Sugerida pela IA' : 'Adicionada manualmente']} />}
        {secao === 'Malas' && viagem && <Crud key={rota + '/malas'} url={url} rota={rota + '/malas'} roupas={roupas}
            campos={[[ 'nome', 'Nome da mala' ]]} singular="mala" titulo={r => r.nome}
            resumo={r => [r.modelo ? 'Sugerida por ' + r.modelo : '', ...r.itens.map(item => item.quantidade + ' × ' + item.roupa_nome)]}
            extras={(executar, recarregar, ocupado) => <Botao titulo="Gerar mala com IA" ocupado={ocupado}
                onPress={() => executar(() => requisitar(url, rota + '/malas/gerar', 'POST').then(recarregar))} />} />}
        {secao === 'Guarda-roupa' && <Crud key="roupas" url={url} rota="/guardaRoupa" campos={roupaCampos}
            singular="roupa" titulo={r => r.nome} resumo={r => [r.estilo + ' · ' + r.cor, r.ocasiao + ' · ' + r.clima]} onChange={atualizarContexto} />}
        {secao === 'Orçamento' && viagem && <Orcamento key={rota} url={url} rota={rota} viagem={viagem} />}
    </View>;
}

export default function App() {
    const [url, setUrl] = useState('');
    return <SafeAreaProvider>
        <SafeAreaView style={s.tela}>
            <StatusBar barStyle="dark-content" />
            <ScrollView contentContainerStyle={s.conteudo} keyboardShouldPersistTaps="handled">
                <Text accessibilityRole="header" style={s.marca}>TripLook AI</Text>
                {url ? <Painel url={url} desconectar={() => setUrl('')} /> : <PedirConexao conectar={setUrl} />}
            </ScrollView>
        </SafeAreaView>
    </SafeAreaProvider>;
}

const s = StyleSheet.create({
    linkApk: { color: cor.acao, fontWeight: '700', textDecorationLine: 'underline', alignSelf: 'flex-start', paddingVertical: 10 },
    resumoOrcamento: { backgroundColor: cor.acao, borderColor: cor.acao },
    resumoTexto: { color: '#e6f5f3', fontSize: 14 },
    saldoOrcamento: { color: cor.branco, fontSize: 28, fontWeight: '800' },
    tela: { flex: 1, backgroundColor: cor.fundo },
    conteudo: { padding: 16, gap: 14, width: '100%', maxWidth: 720, alignSelf: 'center' },
    marca: { color: cor.acao, fontSize: 29, fontWeight: '800' },
    titulo: { color: cor.texto, fontSize: 23, fontWeight: '700' },
    subtitulo: { color: cor.texto, fontSize: 17, fontWeight: '700' },
    rotulo: { color: cor.texto, fontSize: 14, fontWeight: '600' },
    texto: { color: cor.suave, lineHeight: 21 },
    erro: { color: cor.erro, lineHeight: 21 },
    linha: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
    grupo: { gap: 12 },
    cartao: { backgroundColor: cor.branco, borderRadius: 14, borderColor: cor.borda, borderWidth: 1, padding: 14, gap: 9 },
    botao: { backgroundColor: cor.acao, paddingHorizontal: 13, minHeight: 44, justifyContent: 'center', borderRadius: 8, borderWidth: 1, borderColor: cor.acao },
    botaoSecundario: { backgroundColor: cor.branco, borderColor: cor.borda },
    botaoTexto: { color: cor.branco, fontWeight: '700' },
    botaoTextoSecundario: { color: cor.acao },
    desabilitado: { opacity: 0.55 },
    campo: { gap: 4 },
    input: { borderColor: cor.borda, borderWidth: 1, paddingHorizontal: 10, minHeight: 44, borderRadius: 8, color: cor.texto },
    opcao: { paddingHorizontal: 11, minHeight: 44, justifyContent: 'center', borderRadius: 8, borderWidth: 1, borderColor: cor.borda, backgroundColor: cor.branco },
    opcaoAtiva: { backgroundColor: cor.acao, borderColor: cor.acao }
});
