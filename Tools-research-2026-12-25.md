# Обновление Tools.md · 25 декабря 2026

Английский каталог [Tools.md](Tools.md) обновлён 25 декабря 2026 года. Эта записка сохраняет результаты поиска по исходным строкам, ссылки на выпуски и инструкцию для следующей проверки.

- Прочитаны 34 англоязычных выпуска за 31 июля — 22 декабря и загружены 34 украинских соответствия. Внизу есть ссылки на обе версии. Это 34 сюжета выпуска, а не 68 независимых источников.
- Первичный проход включал 174 поисковых запроса. При повторной проверке запросы по всем 153 строкам отправлялись группами. Спорные статусы сверены по документации, репозиториям и заявлениям компаний, где они доступны. Вход в сервисы, покупку подписок и вступление в Discord не тестировал.
- Сохранить язык, порядок и уровни заголовков, пустые строки, выравнивание пробелами, иконки, `<br>`, столбец Links и категории в первой ячейке последней таблицы. Исходный файл UTF-8 без BOM, CRLF, 205 строк. Ширины ячеек между разделителями по таблицам — 180/350, 110/388, 156/371/204, 176/277, 126/402, 112/398, 32/124/353. Править через прямой apply_patch, без git. Не удалять проекты только из-за ошибки доступа, редиректа или отсутствия результатов.
- Номера в таблицах аудита отсылают к исходному Tools.md. На первом этапе получилось 172 строки после добавления 20 записей и объединения Claudia с opcode. T3 Code и Stagewise перенесены в подходящие таблицы.

## Итог редакторской и технической проверки

- На странице 176 позиций. В семи таблицах 158 строк, в пяти списках закрытых и неподдерживаемых проектов 18 записей. В подсчёт включены ранее вынесенные за пределы таблиц Cody, TabbyML, aide и rubberduck. Cody вернулся в расширения для IDE. В последней таблице выделены Code Review, Monitoring и DevOps.
- Проверены все 237 исходных уникальных адресов. Старые страницы Mistral Vibe и BLACKBOX Builder вернули HTTP 404, ссылки заменены. Недоступные домены Reasonix, Plandex, Sweep, Von, Hide, Groq Appgen и Proliferate заменены ссылками на репозитории, документацию или сведения о проекте. Для Proliferate исходный репозиторий также вернул 404. [Страница Proliferate в Y Combinator](https://www.ycombinator.com/companies/proliferate).
- В итоговом каталоге 235 уникальных адресов. Прямой запрос успешно открыл 231. Ещё четыре ответили HTTP 403, страницы доступны через веб-поиск. [Product Hunt](https://www.producthunt.com/categories/ai-coding-agents?order=trending) · [Lovable](https://lovable.dev/) · [Rocket](https://www.rocket.new/) · [WebDev Arena](https://arena.ai/leaderboard/code/webdev).
- Суммарно по нескольким запросам GitHub API проверены статусы всех 45 репозиториев итогового каталога. В повторном полном запуске после четырёх результатов API отвечал HTTP 403. Шесть архивированных репозиториев вынесены из основных таблиц. [Reasonix](https://github.com/esengine/deepseek-reasonix) · [LogiQ](https://github.com/xyOz-dev/LogiQCLI) · [Brokk/Java](https://github.com/BrokkAi/brokk-app) · [aide](https://github.com/codestoryai/aide) · [Zap](https://github.com/zerx-lab/zap-warp) · [TabbyML](https://github.com/TabbyML/tabby).
- Для ручного запуска из корня используйте `bun run --cwd www check:tools`. В GitHub Actions проверка запускается вручную и по понедельникам в 06:17 UTC после публикации [файла workflow](.github/workflows/check-tools.yml) в основной ветке. В сводке выводятся строка, адрес и причина ошибки. HTTP 404/410, обнаружение архивного репозитория среди основных записей или неполная проверка GitHub API приводят к ошибке запуска. Блокировки доступа отмечаются отдельно. Скрипт проверяет адреса ссылок, пропуская изображения иконок. [Код проверки](www/check-tools.mjs).

### Тарифы на 25 декабря 2026 года

Цены в долларах США при помесячной оплате по опубликованным условиям.

| Сервис | Тариф | В месяц |
| --- | --- | --- |
| [GitHub Copilot](https://docs.github.com/en/copilot/get-started/plans) | Pro | $10 |
| [Kiro](https://kiro.dev/pricing/) | Pro | $20 |
| [TRAE](https://www.trae.ai/pricing) | Pro | $20 |
| [PearAI](https://www.trypear.ai/pricing) | Maker, предложение Early Bird | $15 |
| [Orbi Cloud](https://orbi.build/blog/write-a-request/) | Solo / Pro | $29 / $79 |
| [Lumi](https://lumi.new/pricing) | Pro | $25 до скидок |
| [Zed](https://zed.dev/pricing) | Pro | $10 |

## Главные изменения

- **Новые строки.** CLI — fx, jcode, DeepSeek Harness, CodeBuddy Code, oh-my-pi, Sakana Code и goose. Управление агентами — Slack Code, Proliferate, Orca, Herdr, MiMo Desktop, Traycer Desktop и Conductor. IDE — RSCode. Дополнительные инструменты — Voyage Code 4, Momentic Mo, Geiger, VibeWise и DshVibeLearning. Goose найден при сверке сентябрьского выпуска, Conductor — при поиске сделок. [goose](https://block.github.io/goose/) · [Conductor](https://www.conductor.build/).
- **Закрытия.** Сервисы Brokk/Java отключены, репозиторий архивирован. Firebender и расширение Traycer завершили работу 31 октября. Memex Desktop отключён 30 ноября. Charlie Labs закрыла Charlie 5 октября. GitHub Spark снят с github.com. Replay Builder завершил работу, а отдельный сайт Claude Design закрылся 14 декабря после переноса функции в Claude. Jules был доступен только для чтения к дате проверки, закрытие назначено на 31 декабря. [Brokk](https://blog.brokk.ai/goodbye-to-brokk-java/) · [Firebender](https://firebender.com/login) · [Traycer](https://docs.traycer.ai/extension) · [Workshop](https://docs.workshop.ai/workshop-desktop/memex-desktop) · [Charlie](https://charlielabs.ai/blog/charlie-is-shutting-down/) · [GitHub Spark](https://github.com/orgs/community/discussions/203602) · [Replay Builder](https://www.nut.new/) · [Claude Design](https://claude.com/changelog/claude-design-has-moved-into-claude) · [Jules](https://jules.google/docs/changelog/2026-10-29).
- **Поглощения.** Помимо Cursor, проверены Kilo Code → Anaconda, Continue → Cursor, Cline → Replit, продукты Augment Code → Harness, HumanLayer → Factory, Ona → OpenAI, Tabnine → Tricentis, Cubic → Cohere и Conductor → Meta. HoneyBook приобрела команду Fine.dev. По Pierre Computer есть сообщение о намерении OpenAI купить компанию. Дата закрытия этой сделки не подтверждена. [Kilo](https://blog.kilo.ai/p/anaconda-acquires-kilo-code) · [Continue](https://continue.dev/) · [Cline](https://docs.cline.bot/joining-replit) · [Augment](https://www.augmentcode.com/blog/augment-code-next-chapter) · [HumanLayer](https://www.humanlayer.dev/) · [Ona](https://ona.com/stories/ona-joins-openai) · [Tricentis](https://www.tricentis.com/news/tricentis-acquires-tabnine) · [Cubic](https://www.cubic.dev/blog/cubic-joins-cohere) · [Conductor](https://www.axios.com/2026/11/04/meta-acquires-ai-coding-startup-conductor) · [HoneyBook](https://finance.yahoo.com/news/honeybook-acquires-fine-dev-supercharge-130000899.html) · [Pierre Computer](https://www.axios.com/2026/11/04/openai-pierre-computer-github).
- **Смена названия или продукта.** Windsurf → Devin Desktop, OpenWarp → Zap, Memex → Workshop, Hostinger Horizons → Hostinger AI Builder, MGX → Atoms, Diamond → Graphite Agent, Claudia → opcode, Crystal → Nimbalyst, Amazon Q CLI → Kiro CLI. Доступность прежних сервисов MarsCode, JACoB и Pythagora требует отдельной сверки. [Devin](https://docs.devin.ai/desktop/changelog) · [Zap](https://github.com/zerx-lab/zap) · [Hostinger](https://www.hostinger.com/ai-builder) · [Atoms](https://atoms.dev/mgx-is-now-atoms) · [Graphite](https://graphite.com/features/ai-reviews) · [opcode](https://opcode.sh/) · [Nimbalyst](https://www.nimbalyst.com/crystal/) · [Kiro](https://kiro.dev/docs/cli/migrating-from-q/).

## Cursor и Grok Build

- Соглашение подписано 16 июня. **14 августа 2026 года SpaceX завершила покупку Anysphere, Inc. (Cursor)**, и Anysphere стала полностью принадлежащей ей дочерней компанией. Для расчёта обмена акций класса A применили оценку капитала Cursor в **$60 млрд**. В отчёте SpaceX сумма возмещения при приобретении составила **$42,474 млрд**: $38,293 млрд в акциях и $4,181 млрд в замещающих долевых вознаграждениях, относимых к работе сотрудников до сделки. Оценённые в $23,376 млрд вознаграждения за работу после закрытия отражаются отдельно как компенсация сотрудникам. Условия предусматривали денежную компенсацию за дробные акции. [Отчёт SpaceX в SEC, примечание 20](https://www.sec.gov/Archives/edgar/data/1181412/000162828026066880/spcx-20260930.htm) · [сообщение Cursor](https://cursor.com/blog/joining-spacex).
- **30 ноября** объявлена [унификация продуктов](https://grok.com/news/cursor-is-now-grok-build). Cursor стал десктопным Grok Build. IDE, сессии и сторонние модели сохранились. Интерфейс терминала Grok Build теперь работает на обновлённом агентном движке Cursor. Остались старые тарифы Cursor для действующих пользователей. С 7 декабря для Slack, GitHub, Linear и Jira используется `@Build` вместо `@Cursor`. Автоматизации с `agent` продолжают работать. Дату отключения старого CLI не устанавливать без источника.
- [OpenAI, обновление 2 декабря](https://openai.com/index/our-decision-on-cursor-following-its-acquisition-by-spacex/) подтверждает сохранение моделей OpenAI и расширение доступа к Astra. Августовский план отключения и ноябрьская отсрочка устарели.
- В каталоге обновлены ссылки на [Grok Build](https://grok.com/product/build) и [Grok Build TUI](https://docs.grok.com/build/overview). Для терминала описаны интерактивный и безынтерфейсный запуск, ACP, память и перенос сессий Claude Code и Codex. Статус лицензии прежнего CLI не переносился на новый TUI.
- [Origin](https://docs.grok.com/build/agents-window/origin/create-repository) документирован как Git-хостинг в Grok Build. Репозиторий можно синхронизировать с GitHub или вести отдельно.

## Кандидаты из выпусков

| Куда | Проект и первоисточник | Суть |
| --- | --- | --- |
| CLI | [fx](https://github.com/vercel-labs/fx) | Экспериментальный агент Vercel Labs на Zig, интерфейс в стиле shell, MCP, навыки и субагенты. |
| CLI | [jcode](https://github.com/1jehuang/jcode) | Rust, параллельные сессии, обмен сообщениями и предупреждения о конфликтах файлов. |
| CLI | [DeepSeek Harness / dsh](https://github.com/deepseek-ai/deepseek-harness) · [desktop](https://www.deepseek.com/en/harness/) | На Cordis. Цикл агента, инструменты, интерфейс и песочница реализованы плагинами. В desktop есть Trajectory, пресеты и Creator Mode. |
| CLI | [CodeBuddy Code](https://www.codebuddy.ai/docs/cli/overview) | Терминальный агент Tencent для анализа проекта, правок и команд. Не фиксировать неподтверждённый список моделей подписки. |
| CLI | [oh-my-pi / omp](https://github.com/can1357/oh-my-pi) · [Advisor](https://omp.sh/docs/advisor) | Уже упомянут в Pi, заслуживает своей строки как отдельный форк с инструментами IDE и консультантом, который проверяет работу основной модели. [Перенос Advisor в Pi](https://github.com/pasky/pi-omplike-advisor). |
| CLI | [Sakana Code](https://sakana.ai/sakana-code-release/) | Дополнительная находка поиска по Fugu. Открытые движок и CLI, настраиваемые подсказки и обработка контекста. В июльском выпуске речь только о Fugu. |
| Agents Control | [Slack Code](https://www.salesforce.com/slack/introducing-slack-code/) | Каналы для работы команды с агентами, вкладки с планом и diff, обсуждение и согласование изменений. |
| Agents Control | [Proliferate](https://github.com/proliferate-ai/proliferate) | Открытая IDE с параллельным запуском разных агентов в отдельных рабочих деревьях или облаке, повторяемые процессы. |
| Agents Control | [Orca](https://github.com/stablyai/orca) | Для каждого задания выделяются рабочее дерево, терминал и браузер. Есть доска задач и просмотр изменений. |
| Agents Control | [Herdr](https://herdr.dev/) · [TUI](https://herdr.dev/tui/) | Сессии desktop живут в herdr-core после закрытия окна. Классический TUI использует отдельный сервер. Перезапуск ядра не восстанавливает процессы. |
| Agents Control | [MiMo Desktop](https://mimo.mi.com/docs/en-US/updates/feature/desktop) | Десктопный продукт Xiaomi, связать с MiMo Code. |
| IDE | [RSCode](https://github.com/rokartur/rscode) | Независимая реализация интерфейса VS Code на Rust и GPUI с запуском расширений через Bun. Смежный проект, без гарантии полной совместимости. |
| Code security | [Geiger](https://github.com/Atomburstofficial/geiger) | Локальная инвентаризация агентов, MCP, плагинов и расширений. Читает конфигурацию без запуска найденных инструментов. |
| Проверка приложений | [Momentic / Mo](https://momentic.ai/docs/mo/index) | Отдельный агент проверяет сценарии в работающем приложении по исходным требованиям. |
| Skills | [VibeWise](https://github.com/nykooi1/vibe-wise) · [Universal](https://github.com/Itskorrah/vibe-wise-universal) | Для Claude Code и Codex. Сначала пользователь формулирует подход, затем отдельно подтверждает дизайн и реализацию. Universal — независимый форк для нескольких агентов. |
| Skills | [DshVibeLearning](https://github.com/EarzuChan/DshVibeLearning) | Экспериментальный обучающий плагин dsh с планами, заметками и интервальными повторениями. |
| RAG for code | [Voyage Code 4](https://blog.voyageai.com/2026/08/13/voyage-code-4/) | Эмбеддинги для поиска по коду. Опционально, если включать API. |
| Смежные инструменты | [Sculta](https://github.com/wrong-nebula/sculta) · [Rattle](https://github.com/anthropics/rattle) · [AlphaProof Code](https://deepmind.google/blog/introducing-alphaproof-code/) | 3D-движок для агентов, исследовательский язык с доказуемыми контрактами и исследование формальной проверки. Не выдавать за готовые универсальные IDE. |

Дополнительные кандидаты из октябрьской заметки, для которых нужна отдельная проверка перед публикацией — [vibe-learn](https://github.com/rudrasatani13/vibe-learn), [stay-sharp](https://github.com/zhinit/stay-sharp), [Antigravity](https://github.com/adith-p/vibe-wise-agy), [ещё один порт](https://github.com/vijayamukesh13j/vibe-wise), [Pi](https://github.com/Aitbytes/vibe-wise-pi), [MCP](https://github.com/yava-code/vibe-wise-mcp). По первым двум поиск дал посторонние совпадения, прямые страницы не открылись. [Jev](https://typesafe.ai/blog/introducing-system-one-models-and-jev) — API принятия решений. Модели и бенчмарки отдельно в каталог инструментов не переносить.

## Остальные находки и проверка всех 153 строк

В первом столбце ссылка из исходника. Если нет отдельной рекомендации, указано, что удалось найти. Наличие страницы само по себе не доказывает поддержку. Ссылки на старые домены сохранены для сравнения.

Вне таблиц — [Cody поддерживается в Sourcegraph Enterprise](https://sourcegraph.com/docs/cody), статус исправлен в каталоге. Aide архивирован 25 февраля 2025. Дату закрытия Rubberduck из исходника отдельно не подтвердил. В каталоге обновлены [Product Hunt](https://www.producthunt.com/categories/ai-coding-agents), [коллекция OpenRouter](https://openrouter.ai/collections/programming/), [Fusion](https://openrouter.ai/blog/announcements/fusion-beats-frontier/), [WebDev Arena](https://arena.ai/leaderboard/code/webdev) и [TabbyML](https://github.com/TabbyML/tabby). Ollama и LM Studio найдены по исходным адресам.

### Command Line Interface (CLI) Tools

| Строка и проект | Результат |
| --- | --- |
| 7 [Pi Agent](https://pi.dev/) | Pi 1.0, MCP через Code Mode, расширения. Pi Durable — эксперимент. https://earendil.com/posts/pi-1-0/ · https://earendil.com/posts/pi-durable/ |
| 8 [Opencode](https://opencode.ai) | OpenCode 2.6 от 17 декабря заменил Electron на Rust/Rune, общий интерфейс desktop и web. https://github.com/anomalyco/opencode/releases/tag/v2.6.0 |
| 9 [OpenAI Codex](https://github.com/openai/codex) | Проверить формулировки о sandbox и подтверждениях, зависят от настроек. https://developers.openai.com/codex/cli/ |
| 10 [Claude Code](https://www.anthropic.com/claude-code) | Добавить моды на TypeScript внутри процесса. https://claude.com/blog/claude-code-mods |
| 11 [Grok Build CLI](https://x.ai/cli) | См. Grok Build выше. |
| 12 [Muse Code](https://dev.meta.ai/) | Обновить платформы и модели. https://dev.meta.ai/products/muse-code/ |
| 13 [Atlassian Rovo Dev](https://www.atlassian.com/solutions/devops/ai-innovation) | Rovo Dev как отдельный продукт выводится из эксплуатации, функции переходят в Jira. Для Bitbucket Pipelines переход на Rovo CLI к 16 марта 2027. https://www.atlassian.com/software/rovo-dev |
| 14 [Sourcegraph Amp](https://ampcode.com/) | Amp выделился из Sourcegraph. https://ampcode.com/news/amp-frontier-corporation |
| 15 [Antigravity CLI](https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/) | Разделить Antigravity CLI и прежний Gemini CLI. 18 июня переход затронул бесплатные аккаунты и Google One. |
| 16 [Charm Crush](https://github.com/charmbracelet/crush) | Crush 1.0 от 10 декабря. Общий интерактивный терминал, сохранение планов. https://github.com/charmbracelet/crush/releases/tag/v1.0.0 |
| 17 [Mistral Vibe](https://help.mistral.ai/en/collections/1194417-mistral-vibe) | Vibe теперь также название бывшего Le Chat. Уточнить, что строка про CLI. |
| 18 [Kimi Code](https://moonshotai.github.io/kimi-cli/en/) | Старая Kimi CLI архивирована, на странице есть ссылка на замену Kimi Code CLI и миграцию. |
| 19 [MiMoCode](https://github.com/XiaomiMiMo/MiMo-Code) | Упомянуть MiMo Desktop и межсессионную память. |
| 20 [Qwen Code](https://github.com/QwenLM/qwen-code) | Уже есть IDE, desktop и web помимо терминала. |
| 21 [Reasonix](https://reasonix.io/) | Поддержка закончилась 12 ноября 2026. Последняя версия v2.61.0. https://github.com/esengine/deepseek-reasonix |
| 22 [Aider chat](https://aider.chat/) | Страница открылась. Aider - AI Pair Programming in Your Terminal |
| 23 [VT Code](https://github.com/vinhnx/vtcode) | Страница открылась. GitHub - vinhnx/VTCode: VT Code is an open-source agent harness. · GitHub |
| 24 [LogiQ](https://github.com/xyOz-dev/LogiQCLI) | Архив 13 августа 2025. |
| 25 [Brokk](https://github.com/BrokkAi/brokk) | Brokk/Java — сервисы отключены, репозиторий архивирован 21 августа 2026. Продолжают делать Rust-инструменты. https://blog.brokk.ai/goodbye-to-brokk-java/ |
| 26 [Kwaak](https://github.com/bosun-ai/kwaak) | README подтверждает прекращение активной поддержки. |
| 27 [Sidekick](https://github.com/geekforbrains/sidekick-cli) | Страница открылась. GitHub - geekforbrains/sidekick-cli: Your agentic CLI developer · GitHub |
| 28 [octofriend](https://github.com/synthetic-lab/octofriend) | Страница открылась. GitHub - synthetic-lab/octofriend: An open-source coding helper. Very friendly! · GitHub |
| 29 [RA.Aid](https://www.ra-aid.ai/) | Открылась документация https://docs.ra-aid.ai/; в каталоге ссылка ведёт на неё. |
| 30 [Plandex](https://plandex.ai/) | Plandex Cloud с октября 2025 не принимает новых пользователей. Есть self-hosted. https://github.com/plandex-ai/plandex |
| 31 [CodeBuff](https://www.codebuff.com/) | Домен ведёт на Freebuff, отдельный раздел Code. Убрать старую цену. |
| 32 [MyCoder.ai](https://mycoder.ai/) | Страница открылась. MyCoder.ai - AI-Powered Development Assistant |
| 33 [Amazon Q CLI](https://aws.amazon.com/blogs/devops/introducing-the-enhanced-command-line-interface-in-amazon-q-developer/?trk=a59f8d3f-589a-44bf-8569-17c313bd4e50&sc_channel=el) | Заменён Kiro CLI. https://kiro.dev/docs/cli/migrating-from-q/ |
| 34 [T3 Code](https://t3.codes/) | Перенести в Agents Control. Уже поддерживает Claude и Codex. https://t3.codes/docs/faq |

### Agents Control

| Строка и проект | Результат |
| --- | --- |
| 40 [Codex/ChatGPT app](https://openai.com/index/introducing-the-codex-app/) | Актуальная документация ChatGPT desktop перечисляет macOS, Windows и Linux и указывает Codex в боковой панели. https://learn.chatgpt.com/docs/app |
| 41 [JetBrains Air](https://air.dev/) | JetBrains Air — преемник Fleet. |
| 42 [ZCode](https://zcode.z.ai/en) | Сайт уже показывает GLM-5.4. |
| 43 [MiniMax Code](https://code.minimax.io/) | Есть открытый репозиторий https://github.com/MiniMax-AI/minimax-code |
| 44 [GitHub Copilot App](https://github.blog/2026-06-02-github-copilot-app-the-agent-native-desktop-experience/) | В каталоге ссылка на объявление общей доступности https://blog.github.com/changelog/2026-06-17-github-copilot-app-generally-available/. |
| 45 [Zenflow](https://zencoder.ai/zenflow) | Страница открылась. Zenflow by Zencoder - The AI Coding Agent |
| 46 [Codex Micro](https://worklouder.cc/codex-micro) | Проверить тезис о первом устройстве OpenAI. |
| 47 [Orbi](https://orbi.build/?ref=dir-danvo) | Страница открылась. Lights-out software factory: File an Issue. Get a release. |

### Integrated Development Environments

| Строка и проект | Результат |
| --- | --- |
| 54 [Cursor](https://www.cursor.sh/) | См. сделку и новое имя выше. |
| 55 [Zed](https://zed.dev/) | Pro $10 в месяц на https://zed.dev/pricing |
| 56 [GitHub Copilot](https://github.com/features/copilot) | Copilot Fusion выбирает модели по уровню усилий. https://github.blog/changelog/2026-10-28-route-and-orchestrate-models-with-github-copilot-fusion/ |
| 57 [Kiro](https://kiro.dev/) | Страница открылась. Kiro: Ship quality software |
| 58 [Trae](https://www.trae.ai/home) | Проверить TraeCode и Work. https://www.trae.ai/ide |
| 59 [Qoder](https://qoder.com/) | Убрать устаревающую скидку. https://docs.qoder.com/account/pricing |
| 60 [Antigravity](https://antigravity.google/) | Добавить /swarm и CLI. https://antigravity.google/docs/swarm/ |
| 61 [Windsurf](https://windsurf.com/editor) | Windsurf теперь Devin Desktop. https://devin.ai/desktop |
| 62 [PearAI](https://trypear.ai/) | Страница открылась. PearAI - The AI Code Editor For Your Next Project |
| 63 [Void](https://voideditor.com/) | На сайте теперь swarms и shared memory. |
| 64 [JetBrains Fleet](https://www.jetbrains.com/fleet/) | Загрузки Fleet прекращены 22 декабря 2025. https://blog.jetbrains.com/fleet/2025/12/the-future-of-fleet/ |
| 65 [CodeLLM](https://codellm.abacus.ai/) | Домен ведёт на https://desktop.abacus.ai/ |
| 66 [Theia](https://theia-ide.org/#theiaide) | Страница открылась. Theia IDE – AI-Native Open-Source Cloud and Desktop IDE |
| 67 [Firebase studio](https://studio.firebase.google.com/) | С 22 июня 2026 нет новых рабочих пространств и регистраций. Закрытие 22 марта 2027. https://firebase.google.com/docs/studio/get-started |
| 68 [Wrap](https://www.warp.dev/) | Исправить Wrap на Warp. Перепроверить цену. |
| 69 [OpenWarp](https://openwarp.zerx.dev/) | Переименован в Zap. Репозиторий архивирован 17 ноября 2026. https://github.com/zerx-lab/zap-warp |
| 70 [Memex](https://memex.tech) | Memex заменён Workshop, отключён 30 ноября 2026. https://docs.workshop.ai/workshop-desktop/memex-desktop |
| 71 [CodeLayer](https://www.humanlayer.dev/) | HumanLayer куплен Factory. Хостинг закрыт, самостоятельное развёртывание доступно. |
| 72 [Runner](https://runnercode.com/) | Страница открылась. Runner - Coding Agent |

### AI-Coding Extensions for IDEs

| Строка и проект | Результат |
| --- | --- |
| 80 [Zencoder](https://zencoder.ai/) | Страница открылась. Zencoder · The AI Coding Agent |
| 81 [Kilo Code](https://kilocode.ai/) | Anaconda объявила покупку Kilo Code. https://blog.kilo.ai/p/anaconda-acquires-kilo-code |
| 82 [RooCode](https://roocode.com/) | Roo Code, Cloud и Router закрыты 15 мая 2026. Домен ведёт на Roomote. https://github.com/RooCodeInc/Roo-Code-Docs/blob/main/docs/sunset.md |
| 83 [Cline](https://cline.bot/) | Cline присоединился к Replit. Регистрация закрыта 16 декабря, кредиты и ClinePass действуют до 15 января 2027. Open source остаётся. |
| 84 [augment code](https://www.augmentcode.com/) | Harness приобрела Cosmos, Auggie CLI и Code Context Engine. https://www.augmentcode.com/blog/augment-code-next-chapter |
| 85 [Junie](https://www.jetbrains.com/junie/) | Junie в Air и JetBrains IDE. Убрать старое обещание WebStorm. |
| 86 [Continue.dev](https://www.continue.dev/) | Куплен Cursor. Репозиторий больше не поддерживается. https://github.com/continuedev/continue |
| 87 [Ridvay Code](https://ridvay.com/ridvay-code) | Найдена актуальная страница https://code.ridvay.com/. |
| 88 [Supermaven](https://supermaven.com/) | Вторичные источники относят сворачивание отдельного сервиса к ноябрю 2025. Исходная страница недоступна при проверке. Нынешняя доступность автодополнения для старых пользователей не подтверждена. https://deepnoodle.ai/atlas/organizations/supermaven |
| 89 [MarsCode](https://www.marscode.com/) | Страница уже называется Trae. Не считать доказательством полного закрытия. |
| 90 [Twinny](https://twinny.dev/) | Страница открылась. twinny: self-hosted AI coding assistant for VS Code |
| 91 [Firebender](https://firebender.com/) | Сервис плагина закрыт 31 октября 2026. |
| 92 [Sweep AI](https://sweep.dev/) | Найдена документация https://docs.sweep.dev/. Старую цену убрал. |
| 93 [avante.nvim](https://github.com/yetone/avante.nvim) | Переехал в https://github.com/avante-corp/avante.nvim |
| 94 [nvim.ai](https://github.com/magicalne/nvim.ai) | Страница открылась. GitHub - magicalne/nvim.ai: Inspired by Zed AI, it allows you to chat with your buffers, insert code with |
| 95 [qodo](https://www.qodo.ai/) | Qodo объявила об отказе от автодополнения и генерации кода через чат в IDE. Проверка кода продолжается. https://www.qodo.ai/blog/an-update-on-code-generation-at-qodo/ |
| 96 [Tabnine](https://www.tabnine.com/) | Tricentis объявила о приобретении 30 июля 2026 года. Документация расширений доступна, вход не тестировался. https://www.tricentis.com/news/tricentis-acquires-tabnine · https://docs.tabnine.com/main |
| 97 [GitLab Duo](https://about.gitlab.com/gitlab-duo/) | Новое название GitLab Duo Agent Platform. |
| 98 [Amazon Q Developer](https://aws.amazon.com/q/developer/) | Поддержка IDE-плагинов закончится 30 апреля 2027. AWS Console остаётся. https://docs.aws.amazon.com/amazonq/latest/qdeveloper-ug/q-developer-ide-end-of-support.html |
| 99 [Gemini Code Assist](https://codeassist.google/) | С 9 октября нет новых Standard/Enterprise. Действующие по контракту, месячное автопродление до конца 2027. https://docs.cloud.google.com/gemini/docs/codeassist/sunset |
| 100 [Traycer](https://traycer.ai/) | Расширение закрыто 31 октября 2026. Перенести Traycer Desktop в Agents Control. https://docs.traycer.ai/extension |

### Web AI-Powered Generators

| Строка и проект | Результат |
| --- | --- |
| 110 [v0](https://v0.dev/) | https://v0.app/ |
| 111 [Lovable](https://lovable.dev/) | Страница открылась. App & Website Builder · Build Software in Minutes · Lovable |
| 112 [Blitzy](https://blitzy.com/) | Страница открылась. Supercomputing software outcomes for the enterprise |
| 113 [Dyad Code](https://www.dyad.sh/) | Страница открылась. Dyad – Free, Local, Open-Source AI App Builder |
| 114 [Quests](https://quests.dev/) | Страница открылась. Quests · The open-source app builder |
| 115 [bolt](https://bolt.new/) | Страница открылась. Bolt AI builder: Websites, apps & prototypes |
| 116 [nut.new](https://nut.new/) | Replay Builder закрыт, преемник Replay QA. https://www.nut.new/ · https://replay.io/ |
| 117 [Replit](https://replit.com/) | Страница открылась. Transform your business and become a Self-Driving Company · Replit |
| 118 [Base44](https://base44.com/) | Страница открылась. Turn an Idea Into a Working App or Website with AI · Base44 |
| 119 [GitHub Spark](https://github.com/spark) | GitHub Spark снят с github.com, экспорт до 31 августа 2026. https://github.com/orgs/community/discussions/203602 |
| 120 [Horizons](https://www.hostinger.com/horizons) | Теперь Hostinger AI Builder. https://www.hostinger.com/ai-builder |
| 121 [Fine](https://www.fine.dev/) | HoneyBook приобрела команду Fine.dev. Доступность продукта не подтверждена. https://finance.yahoo.com/news/honeybook-acquires-fine-dev-supercharge-130000899.html |
| 122 [Rocket](https://www.rocket.new/) | Страница открылась. Rocket · AI App Builder & Vibe Solutioning Platform |
| 123 [Lumi](https://lumi.new/) | Страница открылась. Lumi – AI Website & App Builder with Database and Backend |
| 124 [Readdy](https://readdy.ai/) | Проверить вручную. Readdy · Your AI Team for Building and Growing Your Business |
| 125 [Von](https://von.dev/) | Проверить вручную. Von.dev: Built for Builders Who Want More Than Magic |
| 126 [Chef by Convex](https://chef.convex.dev) | Chef заменяется, приложения продолжают работать. https://docs.convex.dev/chef/migration-guide |
| 127 [NonBioS](https://www.nonbios.ai/) | Страница открылась. NonBioS.ai - The AI Software Dev |
| 128 [Line0](https://www.line0.dev/) | Страница открылась. Line0 |
| 129 [builder.io](https://www.builder.io/) | Страница открылась. Builder.io: Collaborative Platform to Build With AI Agents |
| 130 [Trickle](https://trickle.so/) | Страница открылась. Trickle · Turn your ideas into live apps and websites with AI |
| 131 [App Creator](https://poe.com/App-Creator) | На странице бота указано Canvas-Creator_DEPRECATED, доступ приватный. https://poe.com/Canvas-Creator |
| 132 [Google Opal](https://opal.withgoogle.com/landing/) | Google закрыл Opal 17 ноября 2026 года. Преемник — навыки Gemini. https://developers.google.com/opal/faq |
| 133 [Bind](https://www.getbind.co/) | Страница открылась. Bind AI IDE - Code Editor and AI Chat |
| 134 [Blackbox App Builder](https://www.blackbox.ai/builder) | Найдена актуальная документация Builder. https://product.blackbox.ai/builder |
| 135 [Pythagora](https://www.pythagora.ai/) | Домен ведёт на https://pazi.ai/ |
| 136 [Сerebras coder](https://cerebrascoder.com/) | Домен ведёт на https://www.cerebras.ai/code — уже другой продукт. |
| 137 [Groq Appgen](https://appgen.groqlabs.com/) | Страница открылась. Groq Appgen |
| 138 [Stagewise](https://stagewise.io/) | Теперь отдельная desktop IDE, переместить. https://stagewise.io/ |
| 139 [Claude Design](https://www.anthropic.com/news/claude-design-anthropic-labs) | Стал типом артефакта в Claude. Отдельный сайт закрылся 14 декабря 2026. https://claude.com/changelog/claude-design-has-moved-into-claude |

### AI Developer

| Строка и проект | Результат |
| --- | --- |
| 145 [Devin](https://app.devin.ai/) | Devin Fusion разделяет планирование и проверку между ведущей моделью и исполнителем. https://cognition.com/blog/local-fusion |
| 146 [OpenHands](https://www.all-hands.dev/) | Agent Canvas координирует локальных агентов через ACP. https://www.openhands.dev/product/canvas |
| 147 [databutton](https://databutton.com/) | Команда объявила о переименовании в Riff. Сейчас сайт описывает агентов для промышленных операций. https://www.linkedin.com/posts/martinsroed_yesterday-we-were-databutton-today-were-activity-7387110422086221824-Pk_p · https://riff.ai/ |
| 148 [Charlie](https://www.charlielabs.ai/) | Charlie Labs свернула работу. В объявлении указано закрытие Charlie 5 октября 2026. https://charlielabs.ai/blog/charlie-is-shutting-down/ |
| 149 [Factory](https://www.factory.ai/) | Новый домен https://factory.com/ |
| 150 [JACoB](https://www.jacb.ai/) | Сайт пустой при проверке, нашлось GitHub App. https://github.com/apps/jacob-ai-bot |
| 151 [MetaGPT X](https://mgx.dev/) | MGX стал Atoms. https://atoms.dev/mgx-is-now-atoms |
| 152 [Jules](https://jules.google.com/) | С 11 ноября только чтение. Закрытие 31 декабря 2026. https://jules.google/docs/changelog/2026-10-29 |
| 153 [Phoenix](https://phoenix.new/) | Страница открылась. Home · Phoenix.new |
| 154 [Ona](https://ona.com/) | Сделка с OpenAI закрыта 10 августа 2026. https://ona.com/stories/ona-joins-openai |

### AI-Enhanced Development Tools

| Строка и проект | Результат |
| --- | --- |
| 162 [Magic Pattern](https://www.magicpatterns.com/) | Magic Patterns во множественном числе. |
| 163 [Tempolabs](https://www.tempo.new/) | Проверить вручную. Tempo - The IDE for the whole team |
| 164 [Anima](https://www.animaapp.com/) | Страница открылась. Anima: Build Websites & Apps with AI · UX Design Agent · Figma to Code |
| 165 [OMNARA](https://omnara.com/) | Теперь открытая платформа агентов, не только iOS. |
| 166 [Sculptor](https://imbue.com/sculptor/) | Страница открылась. Sculptor: the missing UI for parallel coding agents - Imbue |
| 167 [opcode](https://opcode.sh/) | Объединить с Claudia. |
| 168 [Claudia](https://claudiacode.com/) | Claudia переименована в opcode. |
| 169 [Crystal](https://github.com/stravu/crystal) | Crystal устарел в феврале, преемник Nimbalyst. https://www.nimbalyst.com/crystal/ |
| 170 [Claude checkpoints](https://claude-checkpoints.com/) | Страница открылась. Checkpoints for Claude Code - Never lose your work again |
| 171 [Ariana](https://ariana.dev/) | Домен ведёт на Ascii / box. https://ascii.dev/ |
| 172 [SWE-Kit](https://composio.dev/swe-kit/) | Страница открылась. Introducing SweKit: A Framework for Building SWE Agents - Composio |
| 173 [hide](https://hide.sh/) | Проект и документация найдены. https://github.com/hide-org · https://docs.hide.sh/installation/ |
| 174 [Pieces](https://pieces.app/) | Страница открылась. Pieces — The AI memory layer for modern work |
| 175 [Machtiani](https://www.machtiani.chat/) | Страница открылась. machtiani |
| 176 [Jam](https://jam.dev/ai) | Исправить Debuger на Debugger. |
| 177 [Snyk](https://snyk.io/platform/deepcode-ai/) | Страница открылась. DeepCode AI · AI Code Review · AI Security for SAST · Snyk AI · Snyk |
| 178 [Strix](https://usestrix.com/) | Новый URL https://www.strix.ai/ |
| 179 [Sentry](https://sentry.io/welcome/) | Страница открылась. Application Performance Monitoring & Error Tracking Software · Sentry |
| 180 [Sourcebot](https://docs.sourcebot.dev/docs/agents/review-agent) | Документация Review Agent переехала. Новые релизы Sourcebot стали закрытыми. https://docs.sourcebot.dev/docs/features/agents/review-agent · https://www.sourcebot.dev/blog/sourcebot-is-now-closed-source |
| 181 [CodeRabbit](https://www.coderabbit.ai/) | Страница открылась. CodeRabbit · Governance & Control for Agentic Development |
| 182 [Cubic](https://www.cubic.dev) | 13 ноября объявлено о покупке Cohere, продукт поддерживается. https://www.cubic.dev/blog/cubic-joins-cohere |
| 183 [Diamond](https://diamond.graphite.dev/) | Diamond стал Graphite Agent. https://graphite.com/features/ai-reviews |
| 184 [Sonar](https://www.sonarsource.com/solutions/ai/ai-code-assurance/) | Страница открылась. AI Code Assurance · Code Security & Scanning Tools · Sonar |
| 185 [Stakpak](https://stakpak.dev/) | Страница открылась. Stakpak - Ship your code, on autopilot |
| 186 [GitButler](https://blog.gitbutler.com/agents-tab) | Страница открылась. GitButler's Claude Code tab · Butler's Log |
| 187 [Origin](https://cursor.com/origin) | См. Origin выше. |
| 188 [Octocode](https://octocode.ai/) | Страница открылась. Octocode — Evidence-First Code Research for AI Agents & Developers |
| 189 [Context7](https://context7.com/) | Страница открылась. Context7 - Up-to-date docs for AI agents |
| 190 [Spec-kit](https://github.com/github/spec-kit) | Страница открылась. GitHub - github/spec-kit: 💫 Toolkit to help you get started with SDD or any other process! · GitHub |
| 191 [OpenSpec](https://openspec.dev/) | Страница открылась. OpenSpec · A lightweight and configurable spec framework |
| 192 [Repo Prompt](https://repoprompt.com/) | Страница открылась. RepoPrompt — context for coding agents · RepoPrompt |
| 193 [Repomix](https://repomix.com/) | Страница открылась. Repomix · Pack your codebase into AI-friendly formats |
| 194 [ContextForge](https://github.com/seeschweiler/contextforge) | Исходный URL и GitHub API вернули 404. Ссылка заменена на явно обозначенный Windows-форк, README которого ссылается на исходный проект. https://github.com/Zahikusa/contextforge-for-windows |
| 195 [16x Prompt](https://prompt.16x.engineer/) | Страница открылась. 16x Prompt - AI Coding with Advanced Context Management |
| 196 [code2prompt](https://code2prompt.dev/) | Страница открылась. Code2Prompt |
| 197 [FileKitty](https://github.com/banagale/FileKitty) | Страница открылась. GitHub - banagale/FileKitty: GUI for selecting text files for concatenation and submission to LLMs · GitH |
| 198 [Matt Pocock skills](https://github.com/mattpocock/skills) | Страница открылась. GitHub - mattpocock/skills: Skills for Real Engineers. Straight from my .agents directory. · GitHub |


## Как продолжить на другой машине

1. После синхронизации откройте [Tools.md](Tools.md) и этот отчёт. Контрольная точка от 25 декабря — 158 строк в семи таблицах и 18 позиций в архивных списках.
2. При следующей сверке начните с записей, помеченных «проверить вручную», и сервисов с будущей датой закрытия. Для JACoB, Proliferate, Fine и Supermaven отдельно выясните, доступны ли установка и вход. Ошибку поиска или редирект записывайте как результат проверки ссылки.
3. Проверьте наступившие сроки по первоисточникам. Ближайшие — Jules 31 декабря 2026, кредиты и ClinePass 15 января 2027, Rovo Dev в Bitbucket Pipelines 16 марта 2027, Firebase Studio 22 марта 2027 и IDE-плагины Amazon Q Developer 30 апреля 2027. [Jules](https://jules.google/docs/changelog/2026-10-29) · [Cline](https://docs.cline.bot/joining-replit) · [Rovo Dev](https://www.atlassian.com/software/rovo-dev) · [Firebase Studio](https://firebase.google.com/docs/studio/get-started) · [Amazon Q](https://docs.aws.amazon.com/amazonq/latest/qdeveloper-ug/q-developer-ide-end-of-support.html).
4. Сохраняйте английский текст каталога, CRLF, табличное выравнивание, текущие заголовки, пустые строки, иконки и переносы `<br>`. Меняйте строки прямым `apply_patch`. После правок проверьте число столбцов в каждой таблице, отсутствие повторов и открытие новых ссылок. Записывайте дату проверки и ссылку на первоисточник этого изменения.

## Локальные выпуски

- [2026-07-31 EN](eng_2026/07/2026-07-31-08-56.md) · [UA](ukr_2026/07/2026-07-31-11-56.md) — Opus 5 Frequently Makes Mistakes
- [2026-08-01 EN](eng_2026/08/2026-08-01-09-22.md) · [UA](ukr_2026/08/2026-08-01-12-22.md) — Open-source skills for controlling AI
- [2026-08-05 EN](eng_2026/08/2026-08-05-10-07.md) · [UA](ukr_2026/08/2026-08-05-13-07.md) — AI is Burning Money
- [2026-08-08 EN](eng_2026/08/2026-08-08-14-32.md) · [UA](ukr_2026/08/2026-08-08-17-32.md) — Gemini 3.6 Flash and 3.5 Flash Cyber Updates
- [2026-08-15 EN](eng_2026/08/2026-08-15-12-56.md) · [UA](ukr_2026/08/2026-08-15-15-56.md) — Grok 4.6
- [2026-08-24 EN](eng_2026/08/2026-08-24-13-54.md) · [UA](ukr_2026/08/2026-08-24-16-54.md) — fx — a tiny native code agent
- [2026-08-29 EN](eng_2026/08/2026-08-29-11-28.md) · [UA](ukr_2026/08/2026-08-29-14-28.md) — OpenAI Terminates Contract with Cursor!
- [2026-08-29 EN](eng_2026/08/2026-08-29-12-25.md) · [UA](ukr_2026/08/2026-08-29-15-25.md) — DeepSeek Harness (dsh)
- [2026-09-07 EN](eng_2026/09/2026-09-07-08-56.md) · [UA](ukr_2026/09/2026-09-07-11-56.md) — Muse Spark 1.3
- [2026-09-12 EN](eng_2026/09/2026-09-12-08-33.md) · [UA](ukr_2026/09/2026-09-12-11-33.md) — It looks like Google, following Anthropic, is trying to restrict its s
- [2026-09-13 EN](eng_2026/09/2026-09-13-06-42.md) · [UA](ukr_2026/09/2026-09-13-09-42.md) — Cline's biggest upgrade
- [2026-09-19 EN](eng_2026/09/2026-09-19-13-41.md) · [UA](ukr_2026/09/2026-09-19-16-41.md) — Geiger for finding AI agents
- [2026-09-20 EN](eng_2026/09/2026-09-20-08-57.md) · [UA](ukr_2026/09/2026-09-20-11-57.md) — OpenHands from agent to coordinator
- [2026-09-21 EN](eng_2026/09/2026-09-21-20-39.md) · [UA](ukr_2026/09/2026-09-21-23-39.md) — Manifold's GitSpawn vulnerability
- [2026-09-22 EN](eng_2026/09/2026-09-22-13-36.md) · [UA](ukr_2026/09/2026-09-22-16-36.md) — omp (oh-my-pi)
- [2026-09-25 EN](eng_2026/09/2026-09-25-12-43.md) · [UA](ukr_2026/09/2026-09-25-15-43.md) — Grok 4.7
- [2026-10-03 EN](eng_2026/10/2026-10-03-09-57.md) · [UA](ukr_2026/10/2026-10-03-12-57.md) — Pi finally released
- [2026-10-05 EN](eng_2026/10/2026-10-05-12-47.md) · [UA](ukr_2026/10/2026-10-05-15-47.md) — Desktop DeepSeek Harness
- [2026-10-08 EN](eng_2026/10/2026-10-08-20-48.md) · [UA](ukr_2026/10/2026-10-08-23-48.md) — Gemini 4 Argon
- [2026-10-14 EN](eng_2026/10/2026-10-14-10-04.md) · [UA](ukr_2026/10/2026-10-14-13-04.md) — Gemini 4 Argon access
- [2026-10-17 EN](eng_2026/10/2026-10-17-08-12.md) · [UA](ukr_2026/10/2026-10-17-11-12.md) — OpenCode 2.0
- [2026-10-20 EN](eng_2026/10/2026-10-20-11-32.md) · [UA](ukr_2026/10/2026-10-20-14-32.md) — USA
- [2026-10-26 EN](eng_2026/10/2026-10-26-14-35.md) · [UA](ukr_2026/10/2026-10-26-16-35.md) — VibeWise
- [2026-10-29 EN](eng_2026/10/2026-10-29-10-09.md) · [UA](ukr_2026/10/2026-10-29-12-09.md) — The YouTube channel Tech With Tim
- [2026-11-01 EN](eng_2026/11/2026-11-01-22-39.md) · [UA](ukr_2026/11/2026-11-02-00-39.md) — Herdr — a runtime for coding agents
- [2026-11-03 EN](eng_2026/11/2026-11-03-21-49.md) · [UA](ukr_2026/11/2026-11-03-23-49.md) — The article "Plan mode is dead"
- [2026-11-04 EN](eng_2026/11/2026-11-04-21-12.md) · [UA](ukr_2026/11/2026-11-04-23-12.md) — Claude Code mods
- [2026-11-15 EN](eng_2026/11/2026-11-15-10-32.md) · [UA](ukr_2026/11/2026-11-15-12-32.md) — OpenAI models in Cursor: the date was pushed back
- [2026-12-05 EN](eng_2026/12/2026-12-05-21-54.md) · [UA](ukr_2026/12/2026-12-05-23-54.md) — GPT-6.2 Astra and Sol
- [2026-12-07 EN](eng_2026/12/2026-12-07-12-51.md) · [UA](ukr_2026/12/2026-12-07-14-51.md) — The beginning
- [2026-12-09 EN](eng_2026/12/2026-12-09-16-01.md) · [UA](ukr_2026/12/2026-12-09-18-01.md) — Anthropic: a launch skill
- [2026-12-17 EN](eng_2026/12/2026-12-17-17-18.md) · [UA](ukr_2026/12/2026-12-17-19-18.md) — OpenRouter Fusion - a council of models
- [2026-12-18 EN](eng_2026/12/2026-12-18-12-15.md) · [UA](ukr_2026/12/2026-12-18-14-15.md) — GPT-6.3 Astra — feels like GPT-7
- [2026-12-22 EN](eng_2026/12/2026-12-22-14-01.md) · [UA](ukr_2026/12/2026-12-22-16-01.md) — Crush 1.0
