<template>
  <div class="daniya-intro" aria-live="polite">
    <!-- 背景装饰层 -->
    <div class="bg-decor" aria-hidden="true">
      <div class="stars"></div>
      <div class="bubbles">
        <span
          v-for="(style, idx) in bubbleStyles"
          :key="idx"
          class="bubble"
          :style="style"
        ></span>
      </div>
      <div class="golden-ribbon"></div>
      <div class="glow-orb"></div>
    </div>

    <main class="container" ref="mainContainer">
      <!-- HERO 区域 -->
      <header class="hero" role="banner">
        <div class="left-col">
          <button class="avatar-card">
            <picture class="avatar-wrap">
              <img
                src="@/assets/images1/daniya-slty (11).webp"
                class="avatar"
                loading="lazy"
                decoding="async"
              />
            </picture>
            <div class="avatar-meta">
              <span class="avatar-badge">✦ 共鸣能力：泡影视阈</span>
            </div>
          </button>
        </div>
        <div class="right-col" ref="metaCard">
          <div class="hero-panel">
            <h1 class="name">
              达妮娅
              <span class="jp">（星炬学院·虚质科学部）</span>
            </h1>
            <p class="subtitle">哈啊……今天也打个盹吧。</p>
            <p class="lead">
              星炬学院虚质科学部学生，终日懒散摸鱼打瞌睡。
              出席过绝大多数学生活动，常用“温柔”的笑容面对大家。
            </p>
          </div>
        </div>
      </header>

      <!-- 核心机制 -->
      <section id="personality" class="card personality">
        <div class="card-head">
          <h2>✦ 核心机制</h2>
        </div>

        <div class="mech-list">
          <!-- 机制 1：布景之形 -->
          <div class="mech-item">
            <div class="mech-image">
              <img src="./img/skill1.webp" alt="布景之形" loading="lazy" />
            </div>
            <div class="mech-body">
              <h4 class="mech-title">
                <span class="highlight pink">【布景之形】</span>
              </h4>
              <p>
                攻击可获得<span class="highlight blue">【虚质粒子】</span>。
              </p>
            </div>
          </div>

          <!-- 机制 2：幻灭之形 -->
          <div class="mech-item">
            <div class="mech-image">
              <img src="./img/skill2.webp" alt="幻灭之形" loading="lazy" />
            </div>
            <div class="mech-body">
              <h4 class="mech-title">
                <span class="highlight pink">【幻灭之形】</span>
              </h4>
              <p>
                攻击消耗<span class="highlight blue">【虚质粒子】</span>转化为
                <span class="highlight gold">【共形能量】</span>，为
                <span class="highlight pink">【帷幕终景·幻灭之形】</span>充能。
              </p>
            </div>
          </div>

          <!-- 机制 3：熵变强化 -->
          <div class="mech-item">
            <div class="mech-image">
              <img src="./img/skill3.webp" alt="熵变强化" loading="lazy" />
            </div>
            <div class="mech-body">
              <h4 class="mech-title">
                <span class="highlight pink">【熵变强化】</span>
              </h4>
              <p>
                随时间获得<span class="highlight blue">【黯核】</span
                >，用于释放强化共鸣技能。
              </p>
            </div>
          </div>

          <!-- 机制 4：双形态共鸣解放 -->
          <div class="mech-item no-image">
            <div class="mech-body">
              <h4 class="mech-title">
                <span class="highlight gold">✦ 共鸣解放 · 双形态</span>
              </h4>
              <p>
                释放<span class="highlight pink">共鸣解放·布景之形</span
                >，达妮娅获得
                <span class="highlight blue">熵变强化·幻灭之形</span
                >，提升攻击。
              </p>
              <p>
                释放<span class="highlight pink">共鸣解放·幻灭之形</span
                >，达妮娅获得
                <span class="highlight blue">熵变强化·布景之形</span>，持续回复
                <span class="highlight blue">【虚质粒子】</span>。
              </p>
              <p>为队伍中角色提供伤害加成效果。</p>
            </div>
          </div>

          <!-- 机制 5：共鸣模态 -->
          <div class="mech-item no-image">
            <div class="mech-body">
              <h4 class="mech-title">
                <span class="highlight gold">✦ 共鸣模态</span>
              </h4>
              <p>
                处于<span class="highlight pink">聚爆</span>时，高频附加
                <span class="highlight blue">【聚爆效应】</span
                >，提升聚爆体系队伍伤害。
              </p>
              <p>
                处于<span class="highlight pink">集谐</span>时，附加
                <span class="highlight blue">【集谐·偏移】</span>、刷新
                <span class="highlight blue">【集谐·干涉】</span>、积攒
                <span class="highlight blue">【偏谐值】</span
                >，提升集谐体系队伍伤害。
              </p>
            </div>
          </div>

          <!-- 输出流程 -->
          <div class="mech-item output-flow">
            <div class="mech-body">
              <h4 class="mech-title">
                <span class="highlight gold">✦ 输出流程</span>
              </h4>
              <p class="flow-cmd">R-EE-AAAA-R-Q（满协奏切人）</p>
              <p class="abbr">
                A = 普攻 / Z = 重击 / E = 共鸣技能 / R = 共鸣解放 / Q = 声骸
              </p>
            </div>
          </div>
        </div>
      </section>
      <!-- 共鸣状况 -->
      <section id="resonance-status" class="card overview">
        <div class="card-head">
          <h2>✦ 共鸣状况</h2>
        </div>

        <div class="report-grid">
          <!-- 报告 1：频谱检验报告 -->
          <div class="report-card">
            <h4 class="report-title">
              <span class="report-icon">📋</span> 频谱检验报告
            </h4>
            <p class="report-text">
              「调自深空联合：星炬学院学生档案」 「共鸣能力检验报告
              RA2499-G」<br />
              学生姓名：达妮娅 是否具有适格者资质：否<br />
              共鸣能力概述：受试样本拉贝尔曲线波动规律、具有显著周期性特征，检测结果判断为先天型共鸣者，声痕胸口。<br />
              根据举荐方提供的档案，对象能够释放含有回音能量的泡泡，从而提供防护或战斗支援。必要情况下，也可以通过一次性释放泡泡中的回音能量进行爆破。<br />
              此外，根据检测，这种泡泡有着独特的流体结构，除基本防护外，也能够起到类似隧者涂层的虚质隔绝作用。
            </p>
            <div class="report-quote">
              <p>
                “她那用来释放泡泡的装置不是从呜呜物流的广告里买的吗？我侄女也买过同款！那种泡泡怎么可能抵挡虚质？”
              </p>
              <p class="quote-highlight">
                “当初到底是怎么归档的！我的天……这份档案里有半句话是真的吗？”
              </p>
            </div>
          </div>

          <!-- 报告 2：超频诊断报告 -->
          <div class="report-card">
            <h4 class="report-title">
              <span class="report-icon">⚕️</span> 超频诊断报告
            </h4>
            <p class="report-text">
              受试样本拉贝尔波形波形检测图呈椭圆形波动，时域表示稳定，未见任何异常波动倾向。检测结果判断为正常阶段。<br />
              诊断结果：超频临界值正常，稳定性高，暂无超频风险。<br />
              无过往超频史，拉贝尔曲线稳定。 暂无需心理辅导。
            </p>
            <div class="report-quote">
              <p>
                “无过往超频风险和过往超频史？你见过把虚质揉成方块拿来砸人的共鸣者吗？绯雪的战斗记录里她可是连声痕都裂开了！”
              </p>
              <p class="quote-highlight">
                “行了……你这档案我是一个字也不会信了，阿里曼，把黯原那边找到的记录发给我！”
              </p>
            </div>
          </div>
        </div>
      </section>
      <!-- 第一项 -->
      <section id="food" class="card special-section">
        <div class="card-head">
          <h2>✦ 「骗术师」</h2>
        </div>
        <div class="content">
          <div class="img-area">
            <img src="./img/item1.png" loading="lazy" decoding="async" />
          </div>
          <div class="text-block">
            <p>
              达妮娅随身携带的玩偶。与平时见到的光鲜样子不同，破旧的身躯上挤满了手工缝补的痕迹，用于填充内部的虚质早已消失不见。
            </p>
            <span class="quote-inline"
              >"一个破碎又固执的容器，曾被世界所感知，所塑造——如今它正不断央求着：请您带给我一颗心，随便什么样的心都好。"</span
            >
          </div>
        </div>
      </section>

      <!-- 第二项 -->
      <section id="shattered-crystal" class="card special-section">
        <div class="card-head">
          <h2>✦ 星炬纪念相册</h2>
        </div>
        <div class="content">
          <div class="img-area">
            <img src="./img/item2.png" loading="lazy" decoding="async" />
          </div>
          <div class="text-block">
            <p>
              被精心保管的相册，贴满了各种装饰，看得出相册的主人很珍视它。星炬学院的摄影同好会为每位成员都准备了一份个人影集，用于记录学生们在校园活动中的回忆。可这本相册里的内容大都是些集体合影，达妮娅总是露出微笑，一言不发地站在角落里……她通过这种方式来赚取学分。
            </p>
            <span class="quote-inline"
              >"荒野总是沉默不语——也许它本就什么都看不到、听不到，也不在乎我们说些什么，它只是延伸、延伸，向着无穷的远方延伸。"</span
            >
          </div>
        </div>
      </section>

      <!-- 第三项 -->
      <section id="cyclic-clock" class="card special-section">
        <div class="card-head">
          <h2>✦ 「造梦者」</h2>
        </div>
        <div class="content">
          <div class="img-area">
            <img src="./img/item3.png" loading="lazy" decoding="async" />
          </div>
          <div class="text-block">
            <p>
              用于制造巨大泡泡的装置，除造型比较梦幻外，并没有什么特别之处。比起武器，更像是玩具。达妮娅将虚质藏在泡泡之中，伪装出可以守护他人的美好假象。
            </p>
            <span class="quote-inline"
              >"其实阿列夫一从不曾对我们抱有敌意，祂只是对一切都漠不关心，在祂的尺度上，生命与希望都微不足道、毫无意义。可祂也因此永远无法理解，为何虚质空间的黑暗会充满色彩——因为那是来自一整片宇宙残骸的，早在万亿年前就死去的光。那是群星们存在过的证明。"</span
            >
          </div>
        </div>
      </section>

      <!-- 第四项 -->
      <section id="collective-album" class="card special-section">
        <div class="card-head">
          <h2>✦ 夺目甜蜜</h2>
        </div>
        <div class="content">
          <div class="img-area">
            <img src="./img/food.png" loading="lazy" decoding="async" />
          </div>
          <div class="text-block">
            <p>
              达妮娅在料理课上完成的创作，由于课上一直忙于试吃，最后只得选择果酱这种工序简易的料理。这一款果酱的糖分超标，腌制时间不足，熬制火候过大，导致成品最终未能充分混合口感与甜味。不过由于造型独特且有创意，适合拍照打卡留念，最后经同学们投票侥幸获得了不错的分数。
            </p>
            <span class="quote-inline"
              >"吃起来是甜甜的，看起来卖相也不错，这样就差不多了吧？嗯？口感和风味？抱歉，我不太明白你在说什么。"</span
            >
          </div>
        </div>
      </section>
      <!-- 共鸣链详解 -->
      <section
        id="timeline"
        class="card timeline"
        aria-labelledby="timeline-heading"
      >
        <div class="card-head">
          <h2 id="timeline-heading">✦ 共鸣链详解</h2>
        </div>
        <div class="tl-wrap" role="list">
          <div class="vl" aria-hidden="true"></div>
          <ol class="tl-list">
            <li
              v-for="(ev, i) in timeline"
              :key="i"
              class="tl-item"
              role="listitem"
              tabindex="0"
            >
              <div class="tl-card">
                <h3 class="tl-title">第 {{ i + 1 }} 链 · {{ ev.title }}</h3>
                <p class="tl-desc">{{ ev.desc }}</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <!-- 纪事 -->
      <section class="ll-stories" ref="storyRef">
        <div class="card" role="region" aria-labelledby="stories-title">
          <header class="card-head">
            <h2 id="stories-title" class="card-title">✦ 达妮娅纪事</h2>
          </header>
          <main class="card-body">
            <transition name="fade-slide" mode="out-in">
              <article
                :key="items[current].id"
                :id="`panel-${items[current].id}`"
                class="story"
                role="tabpanel"
              >
                <h3 class="story-head">{{ items[current].title }}</h3>
                <div
                  class="story-content"
                  v-html="items[current].content"
                ></div>
              </article>
            </transition>
          </main>
          <footer class="card-foot">
            <button class="nav-btn" @click="prev" aria-label="上一则故事">
              ‹
            </button>
            <div class="pager">{{ current + 1 }} / {{ items.length }}</div>
            <button class="nav-btn" @click="next" aria-label="下一则故事">
              ›
            </button>
          </footer>
        </div>
      </section>
    </main>

    <!-- 浮动小人 -->
    <div class="floating-chibis">
      <img
        v-for="(pet, i) in chibiList"
        :key="i"
        :src="pet.src"
        :style="{ top: pet.top + 'px', left: pet.left + 'px' }"
        class="chibi-img"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from "vue";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
gsap.registerPlugin(ScrollTrigger);

const timeline = ref([
  {
    title: "薄明梦中的寂静光辉",
    desc: `暴击伤害提升30%。
施放共鸣技能拟态泡泡·布景之形、共鸣技能放逐·幻灭之形、普攻·幻灭之形第3段、普攻·幻灭之形第4段、空中攻击·幻灭之形第3段、空中攻击·幻灭之形第4段期间，免疫打断。
处于布景之形进入战斗时，获得熵变强化·布景之形，持续30秒。
处于幻灭之形进入战斗时，获得熵变强化·幻灭之形，持续12秒。`,
  },
  {
    title: "坠入此世一片潮水",
    desc: `处于共鸣模态·聚爆，队伍中的角色施加【聚爆效应】后，该角色热熔伤害加成提升50%，持续15秒。登场角色附近的敌人触发【聚爆效应】引爆后，达妮娅获得1层简并虚质，持续15秒，上限10层。每层简并虚质使达妮娅造成伤害无视目标1%热熔伤害抗性。
达妮娅切换模态时，该效果提前结束。
处于共鸣模态·集谐，共鸣回路效果提升：队伍中的角色施加【集谐·偏移】后，该角色谐度破坏增幅提升20点，持续15秒，目标将积累偏谐值上限100%的【偏谐值】，积累【偏谐值】效果对同一目标300秒内只能触发1次。
达妮娅切换模态时，该效果提前结束。
共鸣技能放逐·幻灭之形伤害倍率提升40%。`,
  },
  {
    title: "黑夜与风中奔驰着赤杨",
    desc: `共鸣解放帷幕终景·幻灭之形伤害倍率提升80%。
【黯核】上限提升至5枚，处于熵变强化时，【黯核】的获取间隔缩短至6秒。
熵变强化·布景之形效果获得强化：每秒获得【虚质粒子】提升至4点。
熵变强化·幻灭之形效果获得强化：施放共鸣解放帷幕终景·幻灭之形时，额外回复30点协奏能量。
固有技能伪物弥留效果强化：
进入战斗时，【黯核】与【虚质粒子】回复至上限。该效果每12秒可触发1次。
【黯核】数量达到上限时，施放普攻·布景之形第4段、共鸣技能拟态泡泡·布景之形消耗所有【黯核】，使本次技能伤害倍率增加1200%，本次伤害为共鸣解放伤害。`,
  },
  { title: "从远方，回到远方", desc: `蚀域攻击间隔缩短至3秒。` },
  {
    title: "若能以谎言缝补心脏",
    desc: `共鸣解放帷幕终景·布景之形造成的伤害提升100%。`,
  },
  {
    title: "祝愿你于静默中，得到太阳",
    desc: `处于熵变强化时，攻击提升60%，热熔伤害加成提升60%。
处于共鸣模态·聚爆时，蚀域对目标造成伤害后，根据【聚爆效应】层数上限引爆【聚爆效应】，本次引爆对【聚爆效应】主目标的伤害倍率提升200%，且不移除【聚爆效应】层数。同一目标最多可受到1次该效果，目标受到共鸣解放帷幕终景·幻灭之形的伤害后，重置该次数，重置效果对同一目标2秒内只能触发1次。
处于共鸣模态·集谐时，队伍中的角色对拥有【集谐·偏移】的【失谐】目标造成谐度破坏伤害时，将额外附加1层【集谐·干涉】，该效果对同一目标3秒内只能触发1次。`,
  },
]);

const reducedMotion =
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const items = [
  {
    id: "1",
    title: "礼物",
    content: `对于将她抚养长大的人们而言，“达妮娅”只是残星会资产的一部分。她的生命，是会长手中的一枚筹码。

 

可“达妮娅”，严格来说却并不能算是一个名字。

在女孩出生的地区，人们常在道别时说达斯维达尼亚，意味着“直到下次再见”。

于人而言，名字是除生命外父母赠与子嗣的第一项恩赐，此后子嗣将以一个崭新个体的身份面对世界，形貌日渐完整，名字也愈发具有指代意味。

女孩将达妮娅选为自己的名字，是因为对她而言，这是家人能留给她的唯一礼物。

哪怕那只是一片属于无根浮萍的、奢侈的梦。

她查询过自己的诞生记录，也曾质疑过自己并非被人工制造的存在，但最后能找到的，依然只有记忆里那幅模糊的道别景象。

她无法通过这份记忆判断什么，每当她和会长提起这件事时，会长都告诉她：记忆并不可靠，忘了吧，一无所知对你才是最好的结果。

也许会长说的不无道理。

在她和娜斯塔霞聊起朋友们的名字时，她得知了那些藏在称呼背后的祈愿与故事：无论是祝福平安喜乐的，寄予理想抱负的，归根结底，大抵都是通向幸福的。可唯独问起“达妮娅”是什么含义时，她没能得到正面回应。

娜斯塔霞不想说，她也就不再追问了。在对人类进行观察与模仿的一年里，她早已深谙藏匿与谎言的原理。

也许，这世上真的有些无迹可寻的事物。

达妮娅甚至无法判断这记忆究竟属于自己，还是来自制造自己的某个原体……甚至，只是被残星会植入的，用于令她屈从的伪证。

女孩听残星会的研究人员提过，构成人体的细胞和物质其实每过一些年就会更换一遍，但生命的独特之处却在于，无论过去多久，都会留下些被不断修饰的东西。

特别是那些再也找不回来路的人……只要是留在记忆里的，哪怕是一种嗅觉都想铭刻成意义，所以有人喜欢看暴雨，有人钟情一段并不特别的旋律，因为人总是擅长用非理性的行为表达情绪，然后故作姿态地展露理性的自己。

或许，世界上真的曾经有一个与母亲挥手告别的，名为“达妮娅”的女孩。

但，那真的是她吗？`,
  },
  {
    id: "2",
    title: "荒芜",
    content: `依偎着坚实、冰冷的虚质舱壁，气泡和带有腥味的液体一起涌入达妮娅的口鼻。

滴答，滴答，滴答。

感官逐渐变得迟钝，时间被缓缓拉得绵长。

她感受到那些构成自己的事物正在被分隔开：她的频率破裂成千丝万缕的线，身躯溶解为污浊汇入海洋——随后，她升腾为穿越世界的大雾与风，从东吹到西，从北刮到南，拂过没有色彩的荒原，直到抵达那片再熟悉不过的、腐烂的星空。

而死寂的世界一如既往地凝视着她，一言不发。

 

当会长选择达妮娅作为接受阿列夫一力量的“容器”时，除身体素质和频率适应性外，最重要的一点是：相比其他那些拥有丰富人生和情感的共鸣者，她做到了一无所有。而一无所有的人，对于自己和世界最大的感受往往就是“无意义”，这点与阿列夫一的存在逻辑相符。

于是，就如同预期的那样，达妮娅成功地接受了这份力量的馈赠，她在虚质空间中与阿列夫一短暂地对视，那些虚质自此开始流经她的血管与脏器，赋予了她操纵虚质粒子，以及链接虚质空间的能力。

那时，虚无曾一度让她感到寂静、熟悉和因此而生的心安。

可后来，随着计划一点点推进，残星会却观测到达妮娅和虚无鸣式之间的共鸣强度正在迅速走低。

力量本身并无变化，出现问题的，是原本被认定是空洞而纯粹的容器：毫无疑问，达妮娅并没有做到真正意义上的完美。

在模仿人类行为和情绪的过程中，她获得了一颗脆弱而痛苦的心。

弱者的心。

这样的她，注定无法成为阿列夫一在此世的化身。因此，残星会需要一个强大到足以驾驭这份“虚无”的内容物来填充躯体，以此来完成制造阿列夫一共鸣者的最终一步。

而达妮娅，也早就知道了自己的最终结局。

只是，当那一天来临的时候，又该怎样评判自己迄今为止的生命呢？

一个被驾驭操纵的傀儡，一个扭曲可怖的怪物……或者，就只是一滴水落进大海里，无人在意。

有时她会回想起在星炬学院度过的那些时光。那个在人群中露出意料之外的笑脸的女孩，那些留在别人记忆里轻笑的，或是懒散或是慌张的女孩——那真的是她吗？

但，那又不是她吗？`,
  },
  {
    id: "3",
    title: "明昼",
    content: `笑是一种很方便的工具，它能以廉价的方式拉进你和别人的距离。

 

第一次见到西格莉卡是在某次分组课题里，那时达妮娅坐在教室的一角，用手指盘卷着耳畔的头发，窥视着同学们两两组队时的样子。

午后的微风吹过门廊，将载具场的车声，广场的喧嚣声糅杂起来，吹动墙上飞行雪绒歌友会的海报，发出噼啪声响。

一个拘谨的声音忽然找到了她，将她从片刻的惬意中惊醒。

“你愿意和我一起完成课题吗，达妮娅同学？”

达妮娅转过头，看到了那位双手倒剪在身后的橙发少女。她习惯性地歪了歪头，确认对方的确是在询问自己后，便将脸上的笑容抹得更深了些，回应道：“当然可以呀，不过，你为什么会找到我呢，西格莉卡？”

西格莉卡告诉她：虽然达妮娅喜欢一个人来往，但在看到同学们吵闹时却会露出幸福的微笑，所以，她觉得达妮娅应该是个很温柔的人。她想和这样的人成为朋友。

温柔。

达妮娅后来仔细研究过这个词的含义，在听到了会长的解释以后，她确信这个词用在她身上有强烈的讽刺意味。

如果能让未来的达妮娅再选一次，或许她会拒绝那个请求吧。不曾相遇，便少了许多麻烦。

可那一刻她却只是点了点头，笑着和西格莉卡说，“好”。

 

前些天，娜斯塔霞和她讲过的话仍停留在耳畔——其实大多数人并不是不害怕死亡……大家只是，尽量不去想。

不去想，不去看，不去听，不去思考。

达妮娅发现，在星炬学院里似乎有什么横亘在人们与死亡之间，为人们遮蔽了它。

白昼里青春奔忙，每分每秒都有新事物等待发掘；而到了夜晚，人们仰望星图，观看被莫宁教授投影出来的梦想——人们就这样被幸福遮蔽了感知，无法认清祂眼瞳里的残忍真相。

可是，梦终究会醒。祂总有一天会来。

那时娜斯塔霞揉着她的头发，告诉她，其实大多数孩子是不会思考这些事情的，你还年轻，还有很棒的未来去见证，你应该像其他同龄人一样更吵闹更快乐一点，而不是每天躲在图书馆里补觉，或者和她这个图书管理员探讨很悲伤的话题。

“死亡是人生的终极命题，可你思考这些思考得太早了，达妮娅。你还没找到那条真正属于你的道路。”

 

达妮娅不知道娜斯塔霞那时说的话是什么意思。她能做的，只有自那以后越来越少地出现在那里。

她不想让娜斯塔霞悲伤。`,
  },
  {
    id: "4",
    title: "群魔",
    content: `会长身边的人，或多或少都听过那个老套的故事。

从前，有个阴差阳错地成了大英雄的蠢货，他为了拯救那些陷入苦难的人，背负了不该属于自己的、难以想象的代价……

会监们对故事主人公的态度各不相同。嘲弄，憎恶，感慨，遗憾——有的付之一笑，有的听若惘闻。

 

而会长口中那个能招来奇迹的名字，于达妮娅而言却只是个遥远而模糊的谎言。

达妮娅不知道自己能否算“陷入苦难的人”，只是当她提起那个人时，会长带着几分哂笑与自嘲地和她说：其实我也觉得他应该出现在这。不过既然他没来，也就说明他或许并不如你祈望的那般全知全能。

可惜啊，达妮娅，看来你所需要的那个神，却并不需要你啊。

 

可其实达妮娅从未觉得那应该是她的神。她只觉得那个人很可怜。

如果一切真如会长所说，那么被奉为救世主的人，也不过是同样被束缚在框架里的囚徒，不过是被遗弃在世界上的，会流血，会悲伤，会死去的人。

也正因此，会长和那个人都没能理解的一件事就是——哪怕那时没有会长留给她的命令，她同样会选择挡在隧锚前。

因为达妮娅得不到答案。

如果追求理想的人注定支付更多代价，那是不是说明那个理想本身就是错的？

毕竟，在那个人看不见的角落里，总有人遵循着更精致的规则生存，他们利用、背叛，一边享用着这个被所守护的世界，一边嘲弄着那些冲向风暴的人。
为什么世界总是对善良的人露出獠牙？为什么总是那些用价值衡量一切的人笑到最后？

而一个连自己的过去都能轻易抛弃的人，又到底是为了什么，才会放弃如今来之不易的一点幸福，去替所有人面对阿列夫一这样荒诞恐怖的事物？

只是为了守护吗？但又有谁能理解？当那个人倒下之后又该如何？

当深空联合的计划已经能救下大多数人时……那个人在坚持的东西，又到底是什么？

 

很多时候，达妮娅藏在层层伪装后的思维并不复杂。

她只是觉得，在那个人、这个世界，或者她自己之间，至少有一个出了问题。`,
  },
  {
    id: "5",
    title: "谎言",
    content: `达妮娅的意识在黑暗中无限坠落。

 

将阿列夫一的最后一块碎片收纳进声痕后，她便再难维系自己的存在形式。虚质又一次淹没了她，就像过去千百次体验过的那样，意识一点点变得缓慢，时间被拉得绵长。

是啊，开始和结尾总是如此相似，一切都刚刚好，足以结成一个完美的圆。

可又与当初来到这里时不同——达妮娅发现自己不知为何停止了颤抖。呼吸变得平稳，胸腔内不再满是忧怖。

再次对视时，她向着那只空洞眼眸缓缓地伸出手。随后，尝试触碰什么的手攥在一起，她将食指和中指张开，对着瞳孔的正中央，做了一个瞄准的手势。

她发现原来阿列夫一是这样可笑的存在。

在无意义的世界中诞生的神明，自然也无法拥有任何东西。虚无的本能驱使祂渴望一切，但无论吞下什么，毁灭什么，祂都还是那副样子，在永恒寂静的世界里孤独地渴求，永远得不到餍足，留不下任何事物。

 

作为嘲弄的依据，达妮娅觉得自己与祂的根本区别就是：如今她已有了一颗属于自己的心。

即便那颗心渺小，脆弱，在时间的尺度上，转瞬即逝。

但就这样一颗毫无意义的心，让她开始像其他人一样期待起明天。

总有人心甘情愿地为了一个谎言活着，就像某个令她挂碍的、讨厌的人说的那样，其实，是心决定着我们是谁。而一旦有了一颗心，人也就有了选择权。就像人类庆祝生日，是因为自那一天以后，人短暂地获得记忆与形体，得以从虚无中逃离。随后，人类会感受世界与幸福，与他人建立联系，用来创造一些虚无以外的东西。

 

此刻，达妮娅闭上眼睛，想象起那些仍在索拉里斯大地上奔走的朋友——西格莉卡在日落的原野上追逐飞鸟，娜斯塔霞在图书馆整理老去的典籍，而那个被自己欺骗过的、常年漂泊的人，正收拾着行囊，即将奔赴远方。

达妮娅忽然觉得有些好笑，她想学着那个人的语气一本正经地说：

“愿他们每个人都幸福、快乐、自由。

愿他们每个人都能实现自己的愿望。”

但话到嘴边，又觉得矫情。

于是，这样就好。

这世上真正属于达妮娅的东西很少，但至少现在，不再作为什么容器，什么样本，什么筹码，也无关那些被赋予的虚无、命令与谎言。

她只是衷心地祝愿。自此以后，她将与他们同在，再不分离。

达妮娅，已找到自己的路。

——

砰。

像一场玩笑——无限坠落的黑暗，忽地有了尽头。

昏冥中，有人轻轻叹了口气，似是等了许久。`,
  },
];
const current = ref(0);

const storyRef = ref<HTMLElement | null>(null);

function prev() {
  current.value = (current.value - 1 + items.length) % items.length;
  storyRef.value?.scrollIntoView({ behavior: "smooth", block: "start" });
}
function next() {
  current.value = (current.value + 1) % items.length;
  storyRef.value?.scrollIntoView({ behavior: "smooth", block: "start" });
}

interface Chibi {
  src: string;
  top: number;
  left: number;
}
const chibiList = ref<Chibi[]>([]);

// 泡泡样式
const bubbleStyles = ref<Record<string, string>[]>([]);
function initBubbleStyles() {
  const bubbles: Record<string, string>[] = [];
  const positions = [
    { top: "8%", left: "12%" },
    { top: "20%", left: "82%" },
    { top: "35%", left: "18%" },
    { top: "50%", left: "75%" },
    { top: "65%", left: "15%" },
    { top: "80%", left: "88%" },
    { top: "28%", left: "55%" },
    { top: "58%", left: "42%" },
    { top: "15%", left: "68%" },
    { top: "72%", left: "52%" },
    { top: "45%", left: "80%" },
    { top: "88%", left: "30%" },
  ];
  const delays = [
    "0s",
    "1.5s",
    "3s",
    "4.5s",
    "6s",
    "7.5s",
    "1s",
    "2.5s",
    "4s",
    "5.5s",
    "7s",
    "8.5s",
  ];
  const durations = [
    "8s",
    "7s",
    "9s",
    "6s",
    "10s",
    "7.5s",
    "8.5s",
    "6.5s",
    "9.5s",
    "7s",
    "8s",
    "6s",
  ];
  const sizes = [
    "14px",
    "10px",
    "18px",
    "12px",
    "16px",
    "11px",
    "17px",
    "13px",
    "15px",
    "12px",
    "16px",
    "14px",
  ];
  for (let i = 0; i < 12; i++) {
    bubbles.push({
      top: positions[i].top,
      left: positions[i].left,
      animationDelay: delays[i],
      animationDuration: durations[i],
      width: sizes[i],
      height: sizes[i],
    });
  }
  bubbleStyles.value = bubbles;
}

onMounted(async () => {
  initBubbleStyles();

  if (!reducedMotion) {
    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".avatar-card", {
      duration: 0.8,
      y: 18,
      opacity: 0,
      scale: 0.99,
    }).from(
      ".right-col > .hero-panel .name",
      { duration: 0.9, x: 24, opacity: 0 },
      "-=0.45"
    );

    gsap.utils.toArray(".tl-item").forEach((it: any, idx: number) => {
      gsap.from(it.querySelector(".tl-card"), {
        scrollTrigger: {
          trigger: it,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
        opacity: 0,
        y: 22,
        duration: 0.7,
        delay: idx * 0.06,
      });
    });

    gsap.to(".avatar-card", {
      scale: 1.007,
      duration: 2.8,
      yoyo: true,
      repeat: -1,
      ease: "sine.inOut",
    });
  }

  // 浮动小人
  const total = 12;
  let pickCount = window.innerWidth <= 768 ? 1 : 3;
  const vw = window.innerWidth,
    vh = window.innerHeight;
  const imgWidth = 100,
    imgHeight = 100;
  function shuffle(arr: any[]) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  const nums = shuffle(Array.from({ length: total }, (_, k) => k + 1));
  const picks = nums.slice(0, pickCount);
  chibiList.value = picks.map((i) => ({
    src: `/QImages/1 (${i}).png`,
    left: Math.random() * (vw - imgWidth),
    top: Math.random() * (vh - imgHeight),
  }));

  await nextTick();
  const imgs = document.querySelectorAll<HTMLImageElement>(".chibi-img");
  imgs.forEach((img, index) => {
    gsap.fromTo(
      img,
      { opacity: 0, scale: 0.5 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.8,
        ease: "back.out(2)",
        delay: 0.2 * index,
      }
    );
    img.addEventListener("mouseenter", () => {
      gsap.killTweensOf(img);
      gsap.to(img, {
        x: `+=${((Math.random() - 0.5) * 400).toFixed(0)}`,
        y: `+=${((Math.random() - 0.5) * 400).toFixed(0)}`,
        duration: 1.2,
        ease: "back.out(2)",
        onComplete: () => animate(img),
      });
    });
    const animate = (el: HTMLImageElement) => {
      const rect = el.getBoundingClientRect();
      let dx = (Math.random() - 0.5) * 200,
        dy = (Math.random() - 0.5) * 200;
      if (rect.x + dx < 200) dx = 200 - rect.x;
      if (rect.x + dx + el.width > window.innerWidth - 200)
        dx = window.innerWidth - 200 - (rect.x + el.width);
      if (rect.y + dy < 200) dy = 200 - rect.y;
      if (rect.y + dy + el.height > window.innerHeight - 200)
        dy = window.innerHeight - 200 - (rect.y + el.height);
      gsap.to(el, {
        x: `+=${dx.toFixed(0)}`,
        y: `+=${dy.toFixed(0)}`,
        rotation: `+=${((Math.random() - 0.5) * 60).toFixed(0)}`,
        duration: 2 + Math.random() * 2,
        ease: "power1.inOut",
        onComplete: () => animate(el),
      });
    };
    animate(img);
  });
});
</script>

<style scoped lang="scss">
$deep: #1a2540;
$pink: #f4a5b8;
$blue: #5b8def;
$gold: #d4a843;
$text: #f0edf5;
$card-bg: rgba(26, 37, 64, 0.5);
$card-border: rgba(244, 165, 184, 0.15);
$shadow: rgba(10, 14, 30, 0.6);

.daniya-intro {
  position: relative;
  min-height: 100vh;
  background: linear-gradient(180deg, $deep 0%, #101a30 100%);
  font-family: "Cinzel", "Noto Serif SC", serif;
  color: $text;
  padding: clamp(20px, 4vw, 80px);
  padding-top: 60px;
  overflow-x: hidden;
}

/* 背景装饰 */
.bg-decor {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  .stars {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(
        1px 1px at 10% 15%,
        rgba(255, 255, 255, 0.4) 0%,
        transparent 100%
      ),
      radial-gradient(1.5px 1.5px at 85% 20%, $pink 0%, transparent 100%),
      radial-gradient(1px 1px at 30% 35%, $blue 0%, transparent 100%),
      radial-gradient(2px 2px at 60% 50%, $gold 0%, transparent 100%);
    opacity: 0.3;
  }
  .bubbles .bubble {
    position: absolute;
    border-radius: 50%;
    background: radial-gradient(
      circle at 30% 30%,
      rgba($pink, 0.25),
      rgba($blue, 0.1) 50%,
      transparent 80%
    );
    border: 1px solid rgba($pink, 0.15);
    animation: bubbleFloat var(--duration) ease-in-out infinite;
    animation-delay: var(--delay);
    filter: blur(1px);
  }
  .golden-ribbon {
    position: absolute;
    bottom: 8%;
    width: 100%;
    height: 2px;
    background: linear-gradient(
      90deg,
      transparent,
      $gold,
      $pink,
      $blue,
      transparent
    );
    filter: blur(1px);
    opacity: 0.2;
    animation: ribbonShift 8s linear infinite;
  }
  .glow-orb {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 400px;
    height: 400px;
    background: radial-gradient(
      circle,
      rgba($blue, 0.05) 0%,
      rgba($pink, 0.03) 50%,
      transparent 70%
    );
    transform: translate(-50%, -50%);
    filter: blur(50px);
    animation: orbPulse 6s ease-in-out infinite;
  }
}

.floating-chibis {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 5;
  .chibi-img {
    position: absolute;
    width: 80px;
    pointer-events: auto;
  }
}

.container {
  position: relative;
  z-index: 2;
  max-width: 1100px;
  margin: 0 auto;
}

/* HERO */
.hero {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 28px;
  align-items: start;
  padding: 12px;
  margin-bottom: 24px;

  .left-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    z-index: 3;
  }

  .avatar-card {
    background: rgba($deep, 0.4);
    backdrop-filter: blur(8px);
    border-radius: 20px;
    padding: 12px;
    border: 1px solid rgba($pink, 0.2);
    box-shadow: 0 12px 40px $shadow;
    cursor: pointer;
    transition: transform 0.3s ease;
    &:hover {
      transform: translateY(-4px);
    }
  }

  .avatar {
    width: 100%;
    height: auto;
    border-radius: 14px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  }

  .avatar-meta {
    margin-top: 8px;
    text-align: center;
  }

  .avatar-badge {
    font-size: 0.85rem;
    color: $pink;
    background: rgba($deep, 0.6);
    padding: 4px 12px;
    border-radius: 20px;
    border: 1px solid rgba($pink, 0.3);
  }

  .hero-panel {
    background: rgba($deep, 0.4);
    backdrop-filter: blur(10px);
    border-radius: 20px;
    padding: 24px;
    border: 1px solid rgba($pink, 0.15);
    box-shadow: 0 12px 40px $shadow;

    .name {
      font-size: clamp(1.8rem, 3vw, 2.8rem);
      margin: 0;
      font-weight: 900;
      background: linear-gradient(90deg, $pink, $blue);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      .jp {
        font-size: 0.9rem;
        color: $gold;
        margin-left: 8px;
        font-weight: 400;
        -webkit-text-fill-color: $gold;
      }
    }
    .subtitle {
      margin: 8px 0 0;
      font-size: 1.1rem;
      color: $pink;
      font-style: italic;
    }
    .lead {
      margin: 12px 0 0;
      color: rgba($text, 0.9);
      line-height: 1.7;
    }
  }
}

/* 卡片 */
.card {
  margin-top: 24px;
  background: rgba($deep, 0.35);
  backdrop-filter: blur(8px);
  border-radius: 20px;
  padding: 24px;
  border: 1px solid rgba($pink, 0.12);
  box-shadow: 0 8px 32px $shadow;
  transition: transform 0.25s ease, box-shadow 0.25s ease;
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 16px 48px rgba($pink, 0.1);
    border-color: rgba($pink, 0.3);
  }
  .card-head h2 {
    margin: 0 0 12px;
    font-size: 1.3rem;
    color: $pink;
  }
}

.personality .mech-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 16px;
}

.mech-item {
  background: rgba($deep, 0.35);
  backdrop-filter: blur(8px);
  border: 1px solid rgba($pink, 0.12);
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  position: relative;

  &:hover {
    transform: translateY(-4px);
    border-color: rgba($pink, 0.4);
    box-shadow: 0 12px 32px rgba($pink, 0.1), 0 0 20px rgba($blue, 0.06);
  }

  // 背景光晕动画
  &::before {
    content: "";
    position: absolute;
    inset: 0;
    background: radial-gradient(
      circle at 30% 20%,
      rgba($pink, 0.06) 0%,
      transparent 60%
    );
    opacity: 0;
    transition: opacity 0.3s;
    z-index: 0;
  }

  &:hover::before {
    opacity: 1;
  }

  &.no-image {
    // 无图片时稍微缩小内边距
    .mech-body {
      padding: 16px 20px;
    }
  }

  &.output-flow {
    background: linear-gradient(135deg, rgba($pink, 0.08), rgba($blue, 0.05));
    border-style: dashed;
    border-color: rgba($gold, 0.3);
  }
}

.mech-image {
  width: 100%;
  position: relative;
  z-index: 1;

  img {
    width: 100%;
    height: auto;
    display: block;
    // 长条形图片适配
    object-fit: cover;
    // 如果图片过长可设置最大高度
    max-height: 200px;
  }
}

.mech-body {
  padding: 14px 20px 18px;
  position: relative;
  z-index: 1;

  h4.mech-title {
    margin: 0 0 6px;
    font-size: 1.05rem;
    font-weight: 700;
  }

  p {
    margin: 4px 0;
    font-size: 0.9rem;
    line-height: 1.6;
    color: rgba($text, 0.9);
  }

  .highlight {
    font-weight: 700;
    padding: 0 2px;
    border-radius: 4px;
    transition: all 0.3s ease;

    &.pink {
      color: $pink;
      text-shadow: 0 0 8px rgba($pink, 0.3);
      &:hover {
        text-shadow: 0 0 16px rgba($pink, 0.6);
      }
    }

    &.blue {
      color: $blue;
      text-shadow: 0 0 8px rgba($blue, 0.3);
      &:hover {
        text-shadow: 0 0 16px rgba($blue, 0.6);
      }
    }

    &.gold {
      color: $gold;
      text-shadow: 0 0 8px rgba($gold, 0.3);
      &:hover {
        text-shadow: 0 0 16px rgba($gold, 0.6);
      }
    }
  }

  .flow-cmd {
    font-family: "Fira Code", "Consolas", monospace;
    font-size: 1.1rem;
    font-weight: 700;
    color: $pink;
    background: rgba($deep, 0.6);
    padding: 8px 16px;
    border-radius: 10px;
    display: inline-block;
    letter-spacing: 1px;
    text-shadow: 0 0 10px rgba($pink, 0.4);
    margin: 8px 0;
    border: 1px solid rgba($pink, 0.2);
  }

  .abbr {
    color: rgba($text, 0.6);
    font-size: 0.8rem;
    font-style: italic;
    margin-top: 4px;
  }
}

/* 移动端适配 */
@media (max-width: 768px) {
  .mech-image img {
    max-height: 150px;
  }
  .mech-body {
    padding: 12px 16px 16px;
  }
  .mech-item.no-image .mech-body {
    padding: 12px 16px 16px;
  }
}
// 共鸣状况区块优化
.overview {
  .report-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-top: 16px;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }
  }

  .report-card {
    background: rgba($deep, 0.3);
    backdrop-filter: blur(8px);
    border: 1px solid rgba($pink, 0.12);
    border-radius: 16px;
    padding: 20px;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;

    &:hover {
      transform: translateY(-3px);
      border-color: rgba($pink, 0.4);
      box-shadow: 0 12px 28px rgba($pink, 0.08);
    }

    // 装饰性微光
    &::before {
      content: "";
      position: absolute;
      top: 0;
      right: 0;
      width: 80px;
      height: 80px;
      background: radial-gradient(
        circle,
        rgba($gold, 0.06) 0%,
        transparent 70%
      );
      border-radius: 0 0 0 80px;
      pointer-events: none;
    }

    .report-title {
      margin: 0 0 12px;
      font-size: 1.05rem;
      color: $pink;
      display: flex;
      align-items: center;
      gap: 8px;
      border-bottom: 1px dashed rgba($gold, 0.2);
      padding-bottom: 8px;

      .report-icon {
        font-size: 1.2rem;
      }
    }

    .report-text {
      color: rgba($text, 0.9);
      line-height: 1.8;
      font-size: 0.9rem;
      margin: 0 0 16px;
    }

    .report-quote {
      margin-top: 12px;
      padding-left: 16px;
      border-left: 3px solid rgba($pink, 0.4);
      background: rgba($pink, 0.04);
      border-radius: 0 8px 8px 0;
      font-style: italic;

      p {
        margin: 0;
        font-size: 1rem;
        color: rgba($text, 0.7);
        line-height: 1.6;

        &.quote-highlight {
          color: $gold;
          font-weight: 600;
          margin-top: 8px;
          font-size: 0.9rem;
          text-shadow: 0 0 6px rgba($gold, 0.15);
        }
      }
    }
  }
}

// ========== 特殊道具展示区优化 ==========
.special-section {
  position: relative;
  overflow: hidden;

  .card-head {
    h2 {
      display: flex;
      align-items: center;
      gap: 8px;

      &::after {
        content: "✦";
        color: $gold;
        font-size: 0.8rem;
        animation: starPulse 2s ease-in-out infinite;
      }
    }
  }

  .content {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 28px;
    align-items: center;
    margin-top: 20px;

    @media (max-width: 768px) {
      grid-template-columns: 1fr;
      gap: 20px;
    }
  }

  // 交替布局：奇数 section 图片在右，偶数在左
  &:nth-child(odd) .content {
    .img-area {
      order: 1;
    }
    .text-block {
      order: 2;
    }
  }
  &:nth-child(even) .content {
    .img-area {
      order: 2;
    }
    .text-block {
      order: 1;
    }
    @media (max-width: 768px) {
      .img-area {
        order: -1;
      }
    }
  }

  .img-area {
    position: relative;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.4);
    transition: transform 0.35s ease, box-shadow 0.35s ease;

    img {
      width: 100%;
      height: auto;
      display: block;
      border-radius: 16px;
      transition: transform 0.5s ease, filter 0.5s ease;
    }

    // 图片装饰边框
    &::before {
      content: "";
      position: absolute;
      inset: 0;
      border: 1px solid rgba($pink, 0.25);
      border-radius: 16px;
      pointer-events: none;
      z-index: 2;
      transition: border-color 0.35s ease;
    }

    // 底部渐变光晕
    &::after {
      content: "";
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 60%;
      background: linear-gradient(
        to top,
        rgba($deep, 0.6) 0%,
        transparent 100%
      );
      border-radius: 0 0 16px 16px;
      pointer-events: none;
      z-index: 1;
      opacity: 0;
      transition: opacity 0.35s ease;
    }

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 16px 40px rgba($pink, 0.15);

      img {
        transform: scale(1.04);
      }

      &::before {
        border-color: rgba($pink, 0.6);
      }

      &::after {
        opacity: 1;
      }
    }
  }

  .text-block {
    position: relative;
    padding: 20px 0;

    p {
      margin: 0;
      line-height: 1.9;
      font-size: 0.95rem;
      color: rgba($text, 0.9);
      position: relative;

      // 首行缩进装饰
      &::first-letter {
        font-size: 1.3em;
        font-weight: 700;
        color: $pink;
      }
    }

    // 引文特殊样式
    .quote-inline {
      display: block;
      margin-top: 14px;
      padding: 12px 18px;
      background: rgba($deep, 0.5);
      border-left: 3px solid $gold;
      border-radius: 0 10px 10px 0;
      font-style: italic;
      color: $gold;
      font-size: 0.88rem;
      line-height: 1.7;
      text-shadow: 0 0 8px rgba($gold, 0.1);
      position: relative;

      &::before {
        content: '"';
        position: absolute;
        left: -6px;
        top: -8px;
        font-size: 2.5rem;
        color: rgba($gold, 0.2);
        font-style: italic;
        pointer-events: none;
      }

      &::after {
        content: '"';
        position: absolute;
        right: 16px;
        bottom: -20px;
        font-size: 2.5rem;
        color: rgba($gold, 0.2);
        font-style: italic;
        pointer-events: none;
      }
    }
  }

  // 第一项「骗术师」- 破旧感点缀
  &:nth-child(1) {
    .img-area {
      &::before {
        box-shadow: inset 0 0 30px rgba($pink, 0.08);
      }
    }
    .text-block .quote-inline {
      border-left-color: $pink;
      color: $pink;
      text-shadow: 0 0 8px rgba($pink, 0.1);
    }
  }

  // 第二项「星炬纪念相册」- 温暖回忆感
  &:nth-child(2) {
    .img-area {
      box-shadow: 0 8px 28px rgba($gold, 0.1);
    }
    .text-block .quote-inline {
      border-left-color: $blue;
      color: $blue;
      text-shadow: 0 0 8px rgba($blue, 0.1);
    }
  }

  // 第三项「造梦者」- 梦幻泡泡感
  &:nth-child(3) {
    .img-area {
      &::before {
        border-style: dashed;
        border-color: rgba($blue, 0.4);
      }
    }
  }

  // 第四项「夺目甜蜜」- 果酱暖色
  &:nth-child(4) {
    .img-area {
      box-shadow: 0 8px 28px rgba($pink, 0.12);
    }
    .text-block p::first-letter {
      color: $gold;
    }
    .text-block .quote-inline {
      border-left-color: $pink;
    }
  }
}

// 星光脉冲动画
@keyframes starPulse {
  0%,
  100% {
    opacity: 0.6;
    transform: scale(1);
  }
  50% {
    opacity: 1;
    transform: scale(1.2);
  }
}
/* 时间线 */
.timeline {
  .tl-wrap {
    position: relative;
    padding: 24px 12px 12px 96px;
  }
  .vl {
    position: absolute;
    left: 80px;
    top: 32px;
    bottom: 20px;
    width: 3px;
    border-radius: 3px;
    background: linear-gradient(180deg, rgba($pink, 0.3), rgba($blue, 0.3));
  }
  .tl-list {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .tl-item {
    margin: 20px 0;
    transition: transform 0.25s ease;
    &:hover {
      transform: translateX(6px);
    }
  }
  .tl-card {
    background: rgba($deep, 0.5);
    border-radius: 14px;
    padding: 16px 20px;
    border-left: 3px solid $pink;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
    transition: border-color 0.3s;
    &:hover {
      border-left-color: $gold;
    }
    .tl-title {
      margin: 0 0 6px;
      color: $gold;
      font-size: 1rem;
    }
    .tl-desc {
      color: rgba($text, 0.9);
      margin: 0;
      white-space: pre-wrap;
    }
  }
}

/* 纪事 */
.ll-stories {
  .card {
    overflow: hidden;
    .card-head .card-title {
      color: $pink;
    }
    .card-body {
      padding: 18px 16px;
      min-height: 160px;
    }
    .story {
      .story-head {
        font-size: 1.2rem;
        color: $gold;
        margin-bottom: 8px;
      }
      .story-content {
        line-height: 1.8;
        color: rgba($text, 0.9);
        white-space: pre-wrap;
      }
    }
    .card-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      border-top: 1px solid rgba($gold, 0.15);
      .nav-btn {
        background: transparent;
        border: 1px solid rgba($pink, 0.3);
        color: $pink;
        padding: 6px 14px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 1.2rem;
        transition: all 0.2s;
        &:hover {
          background: rgba($pink, 0.15);
        }
      }
      .pager {
        color: rgba($text, 0.7);
        font-weight: 600;
      }
    }
  }
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@keyframes bubbleFloat {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-30px) scale(1.05);
  }
}
@keyframes ribbonShift {
  0% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}
@keyframes orbPulse {
  0%,
  100% {
    opacity: 0.3;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 0.5;
    transform: translate(-50%, -50%) scale(1.15);
  }
}

@media (max-width: 980px) {
  .hero {
    grid-template-columns: 1fr;
    gap: 18px;
    .avatar-card {
      width: 160px;
      margin: 0 auto;
    }
  }
  .special-section .content {
    flex-direction: column;
  }
  .timeline {
    .tl-wrap {
      padding-left: 14px;
    }
    .vl {
      display: none;
    }
    .tl-card {
      width: 100%;
    }
  }
}
</style>
