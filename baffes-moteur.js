/* ==========================================================================
   Moteur de « Baffes ivres au saloon » : la simulation (Rapier, corps rigides,
   articulations pilotées en PD, marche active), reprise telle quelle.
   Ce fichier ne dessine rien : la page s'occupe du rendu et du réseau.
   ========================================================================== */
var F = {
        gravity: 9.81,
        massScale: 1.2,
        physicsHz: 180,
        solverIterations: 8,
        drunk: .5,
        leanNoise: .17,
        headingNoise: .65,
        staggerRate: .44,
        staggerForce: 1.25,
        stepNoise: .075,
        legStrength: 1,
        legWobble: .32,
        buckleRate: .38,
        buckleDepth: .35,
        buckleTime: .35,
        heightK: 2400,
        heightD: 220,
        crouch: .06,
        kneeBend: .395,
        ankleShare: .5,
        legPushTan: .226,
        ankleHoriz: 1,
        trunkK: 958,
        trunkD: 90,
        trunkMax: 500,
        swingComp: 0,
        hipGrip: .45,
        leanMax: .14,
        leanVel: .07,
        stepTrigger: .08,
        stepGain: .887,
        stepVelGain: .12,
        swingTime: .3,
        swingTau: .07,
        swingMaxW: 14,
        swingBlend: .2,
        steerMaxTorque: 1200,
        steerReact: .6,
        stepHeight: .09,
        doubleSupport: .06,
        stanceWidth: .11,
        swingAbortLoad: 9,
        maxStep: .5,
        maxLegReach: .42,
        transferK: 40,
        transferD: 12,
        transferLoad: .8,
        transferTime: .3,
        gaitT0: .34,
        gaitTk: .04,
        gaitTmin: .24,
        landBehind: 9,
        landBehindV: 20,
        liftBehind: 9,
        gaitHandoff: 0,
        gaitClock: 1,
        cadence0: .75,
        cadenceK: .28,
        cadenceMax: 1.9,
        swingFrac0: .4,
        swingFracK: .08,
        swingFracMax: .6,
        sprintMinU: .2,
        sprintLeanAng: .26,
        sprintCtrlV: .3,
        sprintLegPush: 1.5,
        sprintPushTan: .35,
        sprintSwingReact: 1,
        headLevel: .8,
        sprintNoBrake: .7,
        sprintBrace: .6,
        sprintKnee: .22,
        useRaibert: 1,
        raibertK: .4,
        raibertV: .12,
        maxStepRun: .55,
        footLockK: 30,
        footMinLoad: .6,
        footLockBehind: .12,
        footLockSpeed: .5,
        footGrip: 1.2,
        runAccel: 9,
        sprintAccelMul: .6,
        runBrake: 12,
        runTurnAcc: 8,
        walkSpeed: 1.9,
        moveForce: 1.3,
        brakeForce: .25,
        brakeMemory: 2.5,
        sprintMul: 2.4,
        sprintRamp: .7,
        sprintLean: .08,
        sprintCost: 16,
        turnRate: 4,
        yawK: 140,
        yawD: 45,
        centerK: 12,
        centerD: 5,
        inputLag: .16,
        control: 1,
        ctrlUpK: 2500,
        ctrlUpD: 260,
        ctrlUpMax: 1400,
        ctrlYawK: 400,
        ctrlYawD: 70,
        ctrlVelK: 7,
        ctrlAccel: 10,
        ctrlLiftMargin: .05,
        ctrlLift: 1.2,
        ctrlTiltFade: 28,
        ctrlShoveTol: 1.3,
        stuckFeet: .5,
        hitCtrlLoss: 1.2,
        spineLean: .05,
        spineSprintLean: .06,
        spineF: 1.4,
        spineBrace: 2.2,
        spineZ: .35,
        spineTwistShare: .65,
        spineGaitTwist: .2,
        spineSway: .2,
        armSwing: .35,
        jointFreqScale: 1,
        kdCap: .9,
        fallenStiffness: .1,
        assist: 1.22,
        assistPush: 1.5,
        rescueLift: .477,
        fallTilt: 55,
        fallHeight: .5,
        fallenMinTime: 1.5,
        getupTime: 2,
        getupFailChance: .13,
        jumpPush: 5.15,
        jumpTime: .16,
        jumpCrouch: .25,
        energyMax: 100,
        energyRegenMove: 1.2,
        hitEnergyLoss: .8,
        muscleFullEnergy: .55,
        muscleMin: .22,
        soberRate: .004,
        drunkMuscleFrom: .85,
        drunkMuscleTo: 2,
        drunkMuscleLoss: .6,
        weakBuckle: 3,
        weakSway: 1.2,
        muscleCtrlPow: 1.6,
        energyRegen: 4,
        jumpCost: 35,
        getupCost: 0,
        quickGetupCost: 0,
        hpMax: 80,
        slapChargeTime: 1.1,
        slapCost: 15,
        slapTime: .26,
        slapFollow: .15,
        slapSpeedMin: 20,
        slapSpeedMax: 30,
        slapCurve: 1.6,
        slapLocal: .45,
        slapImpulse: 420,
        slapDamage: 28,
        slapKnockdown: .55,
        koTime: 6,
        grabReach: .6,
        railBreakJ: 120,
        railMemory: .05,
        railFly: 60,
        railPassThrough: .7,
        hardLand: 4.2,
        crashLand: 6,
        grabMaxMass: 12,
        holdUpright: 25,
        throwSpeed: 11,
        throwLoft: .18,
        throwDamage: 1.8,
        throwPush: 2.5,
        breakSpeed: 5,
        drinkTime: 1.4,
        drinkEnergy: 45,
        drinkHeal: 12,
        drinkDrunk: .14,
        slapReact: .5,
        slapLunge: 6,
        slapTwist: .7,
        armMaxTorque: 900,
        fallDamage: 3,
        fallSafeSpeed: 2.8,
        combatDist: 2.2,
        strafeSpeed: .55,
        backSpeed: .45,
        aimTurnRate: 9,
        fistTwistK: 2,
        fistLeanK: 3,
        fistTurnK: .35,
        fistStepK: .3,
        fistDead: .12,
        guardDist: 2.6,
        punchAssistDist: 2,
        punchAssistCone: .8,
        punchAimDrop: .12,
        punchStepKick: 2,
        punchStep: 1.8,
        punchTime: .22,
        punchArmDelay: .25,
        punchHipTorque: 260,
        punchSpeedRef: 8,
        shoveSpeed: 2.6,
        ragdollImpulse: 230,
        imbalanceImpulse: 70,
        pushChargeTime: .6,
        pushCost: 18,
        pushTime: .2,
        pushImpulse: 260,
        pushMomentum: 1,
        pushLunge: 9,
        pushKnockdown: .5,
        throw2ChargeTime: .9,
        throw2Cost: 20,
        throw2Time: .22,
        throw2Speed: 15,
        throw2Loft: .32,
        throw2Damage: 30,
        grabReachSmall: 1,
        grabReachBig: .95,
        autoAimRange: 12,
        autoAimCone: 1.2,
        dragPrefer: .4,
        grabLongPress: .3,
        shoveVmax: 7,
        shoveJmax: 320,
        shoveRecoil: .35,
        shoveCost: .05,
        refillTime: 12,
        pushSmall: 40,
        pushBig: 260
    },
    Lg = {
        neck: {
            f: 1.7,
            z: .55,
            max: 50
        },
        spine: {
            f: 3.2,
            z: .75,
            max: 450
        },
        shoulder: {
            f: 1.1,
            z: .7,
            max: 60
        },
        elbow: {
            f: 1.1,
            z: .7,
            max: 30
        },
        hip: {
            f: 6,
            z: .9,
            max: 320
        },
        knee: {
            f: 6,
            z: .9,
            max: 300
        },
        ankle: {
            f: 3,
            z: 1,
            max: 120
        },
        kneeStance: {
            f: 3,
            z: 1,
            max: 300
        }
    },
    $g = {
        STATIC: 1,
        BALL: 2,
        charBit: Q => 1 << 2 + Q
    },
    bC = (Q, A) => ((Q & 65535) << 16 | A & 65535) >>> 0;
var LI = (Q, A) => ({
        x: Q.x + A.x,
        y: Q.y + A.y,
        z: Q.z + A.z
    }),
    zI = (Q, A) => ({
        x: Q.x - A.x,
        y: Q.y - A.y,
        z: Q.z - A.z
    }),
    vA = (Q, A) => ({
        x: Q.x * A,
        y: Q.y * A,
        z: Q.z * A
    }),
    SQ = (Q, A) => Q.x * A.x + Q.y * A.y + Q.z * A.z,
    NC = (Q, A) => ({
        x: Q.y * A.z - Q.z * A.y,
        y: Q.z * A.x - Q.x * A.z,
        z: Q.x * A.y - Q.y * A.x
    }),
    lC = Q => Math.hypot(Q.x, Q.y, Q.z),
    OC = (Q, A) => {
        let I = lC(Q);
        return I > A && I > 0 ? vA(Q, A / I) : Q
    },
    vS = () => ({
        x: 0,
        y: 0,
        z: 0,
        w: 1
    }),
    Ag = (Q, A) => ({
        x: Q.w * A.x + Q.x * A.w + Q.y * A.z - Q.z * A.y,
        y: Q.w * A.y - Q.x * A.z + Q.y * A.w + Q.z * A.x,
        z: Q.w * A.z + Q.x * A.y - Q.y * A.x + Q.z * A.w,
        w: Q.w * A.w - Q.x * A.x - Q.y * A.y - Q.z * A.z
    }),
    AC = Q => ({
        x: -Q.x,
        y: -Q.y,
        z: -Q.z,
        w: Q.w
    }),
    fI = (Q, A, I, g) => {
        let C = Math.sin(g / 2);
        return {
            x: Q * C,
            y: A * C,
            z: I * C,
            w: Math.cos(g / 2)
        }
    },
    aI = (Q, A) => {
        let I = 2 * (Q.y * A.z - Q.z * A.y),
            g = 2 * (Q.z * A.x - Q.x * A.z),
            C = 2 * (Q.x * A.y - Q.y * A.x);
        return {
            x: A.x + Q.w * I + (Q.y * C - Q.z * g),
            y: A.y + Q.w * g + (Q.z * I - Q.x * C),
            z: A.z + Q.w * C + (Q.x * g - Q.y * I)
        }
    },
    ye = Q => {
        let {
            x: A,
            y: I,
            z: g,
            w: C
        } = Q;
        C < 0 && (A = -A, I = -I, g = -g, C = -C);
        let B = Math.sqrt(A * A + I * I + g * g);
        if (B < 1e-7) return {
            x: 2 * A,
            y: 2 * I,
            z: 2 * g
        };
        let E = 2 * Math.atan2(B, C);
        return {
            x: A / B * E,
            y: I / B * E,
            z: g / B * E
        }
    },
    AI = (Q, A, I) => Q < A ? A : Q > I ? I : Q,
    IQ = (Q, A, I) => Q + (A - Q) * I,
    Ng = Q => (Q = AI(Q, 0, 1), Q * Q * (3 - 2 * Q));

function Kk(Q) {
    let A = Q >>> 0 || 1;
    return () => (A ^= A << 13, A >>>= 0, A ^= A >>> 17, A ^= A << 5, A >>>= 0, A / 4294967296)
}

function kk(Q, A = .4) {
    let I = [A * (.7 + Q() * .6), A * (1.7 + Q()), A * (3.1 + Q() * 2)],
        g = [Q() * 6.28, Q() * 6.28, Q() * 6.28];
    return C => Math.sin(C * I[0] * 6.283 + g[0]) * .6 + Math.sin(C * I[1] * 6.283 + g[1]) * .3 + Math.sin(C * I[2] * 6.283 + g[2]) * .1
}
var II = {
        STAND: "debout",
        AIR: "en l'air",
        FALLEN: "au sol",
        GETUP: "se rel\xE8ve"
    },
    VS = .43,
    Me = .42,
    Dn = .11,
    gQ = {
        x: 0,
        y: 1,
        z: 0
    },
    on = {
        hip: .6,
        shoulder: 1.3,
        neck: 1,
        spine: .75
    },
    $J = {
        spine: .7,
        neck: .8
    };

function AR() {
    let Q = [];
    Q.push({
        name: "trunk",
        pos: [0, 1, 0],
        cols: [{
            shape: "box",
            size: [.15, .1, .1],
            mass: 14,
            color: "pelvis"
        }],
        extraI: [.9, .5, .9]
    }), Q.push({
        name: "chest",
        pos: [0, 1.34, 0],
        cols: [{
            shape: "capsule",
            size: [.09, .15],
            mass: 24
        }],
        parent: "trunk",
        joint: "spine",
        jpos: [0, 1.13, 0]
    }), Q.push({
        name: "head",
        cols: [{
            shape: "ball",
            size: [.11],
            mass: 5
        }],
        pos: [0, 1.72, 0],
        parent: "chest",
        joint: "neck",
        jpos: [0, 1.6, 0]
    });
    for (let A of [1, -1]) {
        let I = A > 0 ? "L" : "R";
        Q.push({
            name: "uarm" + I,
            cols: [{
                shape: "capsule",
                size: [.13, .06],
                mass: 3.2
            }],
            pos: [.26 * A, 1.31, 0],
            parent: "chest",
            joint: "shoulder",
            jpos: [.26 * A, 1.5, 0],
            side: A
        }), Q.push({
            name: "farm" + I,
            cols: [{
                shape: "capsule",
                size: [.12, .05],
                mass: 2
            }, {
                shape: "ball",
                size: [.08],
                off: [0, -.21, 0],
                mass: 1.1,
                color: "hand"
            }],
            pos: [.26 * A, .95, 0],
            parent: "uarm" + I,
            joint: "elbow",
            jpos: [.26 * A, 1.12, 0],
            hinge: [-2.4, .05],
            side: A
        }), Q.push({
            name: "thigh" + I,
            cols: [{
                shape: "capsule",
                size: [.15, .07],
                mass: 8
            }],
            pos: [.1 * A, .72, 0],
            parent: "trunk",
            joint: "hip",
            jpos: [.1 * A, .93, 0],
            side: A
        }), Q.push({
            name: "shin" + I,
            cols: [{
                shape: "capsule",
                size: [.15, .055],
                mass: 4
            }],
            pos: [.1 * A, .29, 0],
            parent: "thigh" + I,
            joint: "knee",
            jpos: [.1 * A, .5, 0],
            hinge: [-.05, 2.5],
            side: A
        }), Q.push({
            name: "foot" + I,
            cols: [{
                shape: "box",
                size: [.05, .035, Dn],
                mass: 1.2,
                friction: 1.3
            }],
            pos: [.1 * A, .035, .05],
            parent: "shin" + I,
            joint: "ankle",
            jpos: [.1 * A, .08, 0],
            hinge: [-.8, .6],
            side: A
        })
    }
    for (let A of Q)
        for (let I of A.cols) I.mass *= F.massScale;
    return Q
}

function XS(Q, A) {
    let I = [0, 0, 0];
    if (Q.approx) {
        let [g, C, B] = Q.approx, E = Q.mass, i = [Q.pos[0] - A[0], Q.pos[1] - A[1], Q.pos[2] - A[2]];
        return [E / 3 * (C * C + B * B) + E * (i[1] ** 2 + i[2] ** 2), E / 3 * (g * g + B * B) + E * (i[0] ** 2 + i[2] ** 2), E / 3 * (g * g + C * C) + E * (i[0] ** 2 + i[1] ** 2)]
    }
    for (let g of Q.cols) {
        let C = g.mass,
            B;
        if (g.shape === "box") {
            let [o, D, s] = g.size;
            B = [C / 3 * (D * D + s * s), C / 3 * (o * o + s * s), C / 3 * (o * o + D * D)]
        } else if (g.shape === "ball") {
            let o = .4 * C * g.size[0] ** 2;
            B = [o, o, o]
        } else {
            let o = g.size[1],
                D = 2 * g.size[0] + o,
                s = C * (3 * o * o + D * D) / 12;
            B = [s, .5 * C * o * o, s]
        }
        let E = g.off || [0, 0, 0],
            i = [Q.pos[0] + E[0] - A[0], Q.pos[1] + E[1] - A[1], Q.pos[2] + E[2] - A[2]];
        I[0] += B[0] + C * (i[1] ** 2 + i[2] ** 2), I[1] += B[1] + C * (i[0] ** 2 + i[2] ** 2), I[2] += B[2] + C * (i[0] ** 2 + i[1] ** 2)
    }
    if (Q.extraI)
        for (let g = 0; g < 3; g++) I[g] += Q.extraI[g] * F.massScale;
    return I
}

function sn(Q, A, I) {
    let g = Q.x,
        C = A.x,
        B = I.x,
        E = Q.y,
        i = A.y,
        o = I.y,
        D = Q.z,
        s = A.z,
        t = I.z,
        e = g + i + t;
    if (e > 0) {
        let S = Math.sqrt(e + 1) * 2;
        return {
            w: .25 * S,
            x: (s - o) / S,
            y: (B - D) / S,
            z: (E - C) / S
        }
    }
    if (g > i && g > t) {
        let S = Math.sqrt(1 + g - i - t) * 2;
        return {
            w: (s - o) / S,
            x: .25 * S,
            y: (C + E) / S,
            z: (B + D) / S
        }
    }
    if (i > t) {
        let S = Math.sqrt(1 + i - g - t) * 2;
        return {
            w: (B - D) / S,
            x: (C + E) / S,
            y: .25 * S,
            z: (o + s) / S
        }
    }
    let a = Math.sqrt(1 + t - g - i) * 2;
    return {
        w: (E - C) / a,
        x: (B + D) / a,
        y: (o + s) / a,
        z: .25 * a
    }
}
var jI = Q => {
    let A = lC(Q) || 1;
    return vA(Q, 1 / A)
};

function MD(Q, A, I) {
    let g = zI(A, Q),
        C = lC(g);
    C = AI(C, .25, VS + Me - .003);
    let B = jI(g),
        E = Math.acos(AI((C * C - VS * VS - Me * Me) / (2 * VS * Me), -1, 1)),
        i = Math.asin(AI(Me * Math.sin(E) / C, -1, 1)),
        o = zI(I, vA(B, SQ(I, B)));
    lC(o) < .001 && (o = {
        x: 0,
        y: 0,
        z: 1
    }), o = jI(o);
    let D = LI(vA(B, Math.cos(i)), vA(o, Math.sin(i))),
        s = zI(vA(o, Math.cos(i)), vA(B, Math.sin(i))),
        t = vA(D, -1),
        e = NC(t, s);
    return {
        q: sn(e, t, s),
        k: E
    }
}
var _S = class {
    constructor(A, I, {
        index: g = 0,
        position: C = {
            x: 0,
            y: 0,
            z: 0
        },
        heading: B = 0,
        seed: E = 1,
        color: i = 13664336,
        env: o = []
    } = {}) {
        this.R = A, this.world = I, this.index = g, this.color = i, this.env = o, this.bit = $g.charBit(g), this.groups = bC(this.bit, 65535 & ~this.bit), this.rayGroups = bC($g.STATIC, 65535 & ~this.bit & ~$g.BALL), this.parts = {}, this.list = [], this.joints = [], this.J = {}, this.build(C, B);
        let D = Kk(E * 9301 + 49297);
        this.rng = D;
        let s = t => kk(D, t);
        this.n = {
            leanX: s(.3),
            leanZ: s(.25),
            head: s(.09),
            speed: s(.4),
            legL: s(.35),
            legR: s(.35),
            arms: s(.6),
            neck: s(.5)
        }, this.input = {
            x: 0,
            z: 0,
            jump: !1,
            getup: !1,
            slapL: !1,
            slapR: !1,
            sprint: !1,
            push: !1,
            aimYaw: null
        }, this.carry = null, this.shove = null, this.foe = null, this.hp = F.hpMax, this.ko = !1, this.hits = [], this.arms = [1, -1].map(t => ({
            s: t,
            side: t > 0 ? "L" : "R",
            phase: "idle",
            c: 0,
            t: 0,
            hit: !1,
            shoulder: this.J["uarm" + (t > 0 ? "L" : "R")],
            elbow: this.J["farm" + (t > 0 ? "L" : "R")],
            hand: this.parts["farm" + (t > 0 ? "L" : "R")]
        })), this.heading = B, this.vDes = {
            x: 0,
            z: 0
        }, this.energy = F.energyMax, this.t = D() * 100, this.legs = [this.makeLeg(1), this.makeLeg(-1)], this.lastSwing = -1, this.dsTimer = 0, this.transfer = null, this.jumpT = 0, this.falls = 0, this.debug = {}, this.assistT = 0, this.setState(II.STAND), this.falls = 0
    }
    makeLeg(A) {
        let I = A > 0 ? "L" : "R";
        return {
            s: A,
            side: I,
            thigh: this.parts["thigh" + I],
            shin: this.parts["shin" + I],
            foot: this.parts["foot" + I],
            hip: this.J["thigh" + I],
            knee: this.J["shin" + I],
            ankle: this.J["foot" + I],
            swing: null,
            contact: !1,
            load: 0,
            loadS: 0,
            w: .5,
            buckle: 0,
            strength: 1
        }
    }
    build(A, I) {
        let g = this.R,
            C = this.world,
            B = fI(0, 1, 0, I),
            E = D => LI(A, aI(B, {
                x: D[0],
                y: D[1],
                z: D[2]
            })),
            i = AR();
        for (let D of i) {
            let s = E(D.pos),
                t = C.createRigidBody(g.RigidBodyDesc.dynamic().setTranslation(s.x, s.y, s.z).setRotation(B).setLinearDamping(.05).setAngularDamping(.4).setCanSleep(!1).setCcdEnabled(!0)),
                e = [];
            for (let y of D.cols) {
                let w = y.shape === "box" ? g.ColliderDesc.cuboid(...y.size) : y.shape === "capsule" ? g.ColliderDesc.capsule(y.size[0], y.size[1]) : g.ColliderDesc.ball(y.size[0]);
                y.off && (w = w.setTranslation(...y.off)), w.setMass(y.mass).setFriction(y.friction ?? .7).setRestitution(.05).setCollisionGroups(this.groups), e.push(C.createCollider(w, t))
            }
            D.extraI && t.setAdditionalMassProperties(0, {
                x: 0,
                y: 0,
                z: 0
            }, {
                x: D.extraI[0] * F.massScale,
                y: D.extraI[1] * F.massScale,
                z: D.extraI[2] * F.massScale
            }, {
                x: 0,
                y: 0,
                z: 0,
                w: 1
            }, !0);
            let a = D.cols.reduce((y, w) => y + w.mass, 0),
                S = {
                    ...D,
                    rb: t,
                    colliders: e,
                    mass: a,
                    children: []
                };
            this.parts[D.name] = S, this.list.push(S)
        }
        for (let D of i) {
            if (!D.parent) continue;
            let s = this.parts[D.parent],
                t = this.parts[D.name],
                e = {
                    x: D.jpos[0] - s.pos[0],
                    y: D.jpos[1] - s.pos[1],
                    z: D.jpos[2] - s.pos[2]
                },
                a = {
                    x: D.jpos[0] - D.pos[0],
                    y: D.jpos[1] - D.pos[1],
                    z: D.jpos[2] - D.pos[2]
                },
                S = D.hinge ? g.JointData.revolute(e, a, {
                    x: 1,
                    y: 0,
                    z: 0
                }) : g.JointData.spherical(e, a),
                y = C.createImpulseJoint(S, s.rb, t.rb, !0);
            D.hinge && y.setLimits(D.hinge[0], D.hinge[1]), y.setContactsEnabled(!1), s.children.push(t);
            let w = {
                name: D.name,
                type: D.joint,
                parent: s,
                child: t,
                jpos: D.jpos,
                a1: e,
                target: vS(),
                side: D.side || 0,
                mode: "pd",
                gain: 1,
                freq: null
            };
            this.joints.push(w), this.J[D.name] = w
        }
        let o = (D, s = []) => (s.push(D), D.children.forEach(t => o(t, s)), s);
        for (let D of this.joints) {
            let s = XS(D.child, D.jpos),
                t = XS(D.parent, D.jpos);
            if (D.type === "spine") {
                let e = new Set(o(D.child));
                t = [0, 0, 0];
                for (let a of this.list)
                    if (!e.has(a)) {
                        let S = XS(a, D.jpos);
                        for (let y = 0; y < 3; y++) t[y] += S[y]
                    }
            }
            D.mu = s.map((e, a) => e * t[a] / (e + t[a])), D.isub = [0, 0, 0];
            for (let e of o(D.child)) {
                let a = XS(e, D.jpos);
                for (let S = 0; S < 3; S++) D.isub[S] += a[S]
            }
        }
        this.mass = this.list.reduce((D, s) => D + s.mass, 0), this.comRest = this.list.reduce((D, s) => D + s.mass * s.pos[1], 0) / this.mass
    }
    dk() {
        return AI(F.drunk + (this.drunkExtra || 0), 0, 1.3)
    }
    heldMass() {
        return this.arms.reduce((A, I) => A + (I.hold ? I.hold.obj.mass : 0), 0) + (this.carry ? this.carry.obj.mass : 0)
    }
    respawn(A) {
        let I = fI(0, 1, 0, this.heading);
        for (let g of this.list) {
            let C = LI(A, aI(I, {
                x: g.pos[0],
                y: g.pos[1],
                z: g.pos[2]
            }));
            g.rb.setTranslation(C, !0), g.rb.setRotation(I, !0), g.rb.setLinvel({
                x: 0,
                y: 0,
                z: 0
            }, !0), g.rb.setAngvel({
                x: 0,
                y: 0,
                z: 0
            }, !0)
        }
        for (let g of this.legs) g.swing = null;
        this.transfer = null, this.vDes = {
            x: 0,
            z: 0
        }, this.setState(II.STAND), this.assistT = 1.2, this.respawns = (this.respawns || 0) + 1
    }
    com() {
        let A = 0,
            I = 0,
            g = 0,
            C = 0,
            B = 0,
            E = 0;
        for (let o of this.list) {
            let D = o.rb.worldCom ? o.rb.worldCom() : o.rb.translation(),
                s = o.rb.linvel();
            A += D.x * o.mass, I += D.y * o.mass, g += D.z * o.mass, C += s.x * o.mass, B += s.y * o.mass, E += s.z * o.mass
        }
        let i = this.mass;
        for (let o of this.arms || [])
            if (o.hold) {
                let D = o.hold.obj,
                    s = D.rb.translation(),
                    t = D.rb.linvel(),
                    e = D.mass;
                A += s.x * e, I += s.y * e, g += s.z * e, C += t.x * e, B += t.y * e, E += t.z * e, i += e
            } if (this.carry) {
            let o = this.carry.obj,
                D = o.rb.translation(),
                s = o.rb.linvel(),
                t = o.mass;
            A += D.x * t, I += D.y * t, g += D.z * t, C += s.x * t, B += s.y * t, E += s.z * t, i += t
        }
        return {
            p: {
                x: A / i,
                y: I / i,
                z: g / i
            },
            v: {
                x: C / i,
                y: B / i,
                z: E / i
            }
        }
    }
    jointWorld(A) {
        let I = A.parent.rb.translation();
        return LI(I, aI(A.parent.rb.rotation(), A.a1))
    }
    rayN(A, I) {
        let g = this.world.castRayAndGetNormal(new this.R.Ray(A, {
            x: 0,
            y: -1,
            z: 0
        }), I, !0, void 0, this.rayGroups);
        return g ? {
            toi: g.timeOfImpact,
            n: g.normal
        } : null
    }
    footQ(A, I) {
        if (!I || I.y > .995 || I.y < .5) return A;
        let g = NC(gQ, I),
            C = lC(g);
        return C < 1e-4 ? A : Ag(fI(g.x / C, g.y / C, g.z / C, Math.asin(AI(C, -1, 1))), A)
    }
    ray(A, I) {
        let g = this.world.castRay(new this.R.Ray(A, {
            x: 0,
            y: -1,
            z: 0
        }), I, !0, void 0, this.rayGroups);
        return g ? g.timeOfImpact : 1 / 0
    }
    measureLoads(A) {
        for (let I of this.legs) {
            let g = 0,
                C = I.foot.colliders[0];
            for (let B of this.env) this.world.contactPair(C, B, E => {
                for (let i = 0; i < E.numContacts(); i++) g += E.contactImpulse(i)
            });
            I.load = g / A, I.loadS += (I.load - I.loadS) * Math.min(1, A / .04)
        }
    }
    setState(A) {
        if (this.state = A, this.stateTime = 0, A === II.STAND && this.stateTimePrev !== void 0 && (this.getupFails = 0), this.stateTimePrev = 0, A === II.FALLEN) {
            this.falls++;
            for (let I of this.legs) I.swing = null;
            this.transfer = null
        }
    }
    applyJoint(A, I, g) {
        A.child.rb.applyTorqueImpulse(vA(I, g), !0), A.parent.rb.applyTorqueImpulse(vA(I, -g), !0)
    }
    pd(A, I, g, C = 1, B = Lg[A.type], E = !1, i = 1) {
        let o = 6.283 * B.f * F.jointFreqScale * Math.sqrt(Math.max(C, .001)),
            D = A.parent.rb.rotation(),
            s = A.child.rb.rotation(),
            t = AC(s),
            e = E ? I : Ag(D, I),
            a = aI(t, ye(Ag(e, t))),
            S = A.parent.rb.angvel(),
            y = A.child.rb.angvel(),
            w = aI(t, E ? y : {
                x: y.x - S.x,
                y: y.y - S.y,
                z: y.z - S.z
            }),
            M = [a.x, a.y, a.z],
            n = [w.x, w.y, w.z],
            K = [0, 0, 0];
        for (let c = 0; c < 3; c++) {
            let r = Math.min(o, F.kdCap * A.mu[c] / g / (2 * B.z * A.isub[c]), Math.sqrt(.3 * A.mu[c] / (g * g) / A.isub[c])),
                G = A.isub[c] * r * r,
                U = 2 * B.z * A.isub[c] * r;
            K[c] = (G * M[c] - U * n[c]) * (c === 1 ? i : 1)
        }
        return OC(aI(s, {
            x: K[0],
            y: K[1],
            z: K[2]
        }), B.max * Math.max(C, .05))
    }
    step(A) {
        this.t += A, this.stateTime += A;
        let I = Math.min(1.8, this.dk() * (1 + F.weakSway * (1 - (this.muscle ?? 1))) + .25 * (1 - (this.muscle ?? 1))),
            g = this.t,
            C = F.gravity,
            B = Math.hypot(this.input.x || 0, this.input.z || 0) < .1 && !this.input.attack && !this.input.sprint;
        this.energy = Math.min(F.energyMax, this.energy + (B ? F.energyRegen : F.energyRegenMove) * A);
        let E = AI(this.energy / (F.energyMax * F.muscleFullEnergy), 0, 1);
        this.drunkExtra = Math.max(0, (this.drunkExtra || 0) - F.soberRate * A);
        let i = AI((F.drunk + (this.drunkExtra || 0) - F.drunkMuscleFrom) / (F.drunkMuscleTo - F.drunkMuscleFrom), 0, 1),
            o = AI((F.muscleMin + (1 - F.muscleMin) * Ng(E)) * (1 - F.drunkMuscleLoss * i), F.muscleMin * .6, 1);
        this.muscle = (this.muscle ?? 1) + (o - (this.muscle ?? 1)) * Math.min(1, A * 2);
        let D = this.parts.trunk.rb,
            s = D.rotation(),
            t = D.angvel();
        if (this.seat) {
            this.stepSeated(A, I, g);
            return
        }
        let e = aI(s, gQ),
            a = Math.acos(AI(e.y, -1, 1)) * 57.2958,
            {
                p: S,
                v: y
            } = this.com(),
            w = {
                x: y.x,
                y: 0,
                z: y.z
            };
        {
            let f = D.translation(),
                tA = this.ray(f, 6);
            this.floorY = isFinite(tA) ? f.y - tA : this.floorY ?? 0
        }
        for (let f of ["head", "trunk"]) {
            let tA = this.parts[f].rb,
                BA = tA.linvel(),
                pA = tA.translation().y - (this.floorY ?? 0),
                EI = "_pv" + f,
                nI = this[EI];
            if (nI && pA < (f === "head" ? .45 : .5) && nI.y < -F.fallSafeSpeed && BA.y - nI.y > F.fallSafeSpeed) {
                let OI = Math.round((-nI.y - F.fallSafeSpeed) * F.fallDamage * (f === "head" ? 1.5 : 1));
                OI > 0 && (this.hp = Math.max(0, this.hp - OI), this.fallHits = this.fallHits || [], this.fallHits.push({
                    dmg: OI,
                    part: f,
                    pos: tA.translation()
                }), this.hp <= 0 && !this.ko && (this.ko = !0, this.koCount = (this.koCount || 0) + 1, this.state !== II.FALLEN && (this.fallCause = "ko", this.setState(II.FALLEN)), this.stateTime = 0))
            }
            this[EI] = {
                y: BA.y
            }
        }
        let M = 0,
            n = 0,
            K = 0;
        for (let f of this.legs) {
            let tA = f.foot.rb.translation(),
                BA = this.rayN({
                    x: tA.x,
                    y: tA.y + .05,
                    z: tA.z
                }, .3),
                pA = BA ? BA.toi : 1 / 0;
            f.gn = BA ? BA.n : null, f.contact = pA < .05 + .035 + .03 || f.loadS > 30, f.groundY = isFinite(pA) ? tA.y + .05 - pA : this.groundY ?? 0, f.contact && M++, f.contact && isFinite(pA) && (K++, n += f.groundY)
        }
        n = K ? n / K : M ? this.groundY ?? 0 : this.floorY ?? this.groundY ?? 0, this.groundY = n, this.onSlope = this.legs.some(f => f.contact && f.gn && f.gn.y < .975);
        let c = S.y - (this.onSlope ? Math.max(n, this.floorY ?? n) : n);
        this.stunT = Math.max(0, (this.stunT || 0) - A);
        let r = this.input.x,
            G = this.input.z;
        this.stunT > 0 && (r = 0, G = 0);
        let U = Math.hypot(r, G);
        U > 1 && (r /= U, G /= U);
        let k = this.n.head(g) * F.headingNoise * I,
            J = Math.cos(k),
            l = Math.sin(k),
            d = this.input.sprint && U > .1 && this.state === II.STAND && this.energy > 1;
        this.sprintK = (this.sprintK || 0) + ((d ? 1 : 0) - (this.sprintK || 0)) * Math.min(1, A / (d ? F.sprintRamp : .4)), d && (this.energy = Math.max(0, this.energy - F.sprintCost * A));
        let u = this.input.aimYaw != null && (this.input.attack || this.arms.some(f => f.phase !== "idle" || f.hold) || this.carry || this.shove || this.foe && this.foe.dist < F.combatDist),
            b = F.walkSpeed * (1 + (F.sprintMul - 1) * this.sprintK) * (1 + .3 * I * this.n.speed(g));
        if (u && U > .1) {
            let f = (r * Math.sin(this.heading) + G * Math.cos(this.heading)) / U;
            b *= f > 0 ? IQ(F.strafeSpeed, 1, f) : IQ(F.strafeSpeed, F.backSpeed, -f)
        }
        let q = {
                x: (r * J + G * l) * b,
                z: (-r * l + G * J) * b
            },
            W = Math.min(1, A / F.inputLag),
            v = (q.x - this.vDes.x) * W,
            j = (q.z - this.vDes.z) * W,
            iA = Math.hypot(this.vDes.x, this.vDes.z);
        if (iA > .3) {
            let f = this.vDes.x / iA,
                tA = this.vDes.z / iA,
                BA = v * f + j * tA,
                pA = -v * tA + j * f,
                EI = F.runAccel * (1 + (F.sprintAccelMul - 1) * (this.sprintK || 0));
            BA = AI(BA, -F.runBrake * A, EI * A), pA = AI(pA, -F.runTurnAcc * A, F.runTurnAcc * A), v = BA * f - pA * tA, j = BA * tA + pA * f
        }
        this.vDes.x += v, this.vDes.z += j, this.lungeV = 0;
        let _ = this.foe && this.foe.dist < F.punchAssistDist ? AI((this.foe.dist - .7) / .45, .3, 1.8) : .6;
        for (let f of this.arms) f.phase === "strike" && !f.hold && f.t < f.T && (this.lungeV = Math.max(this.lungeV, F.punchStep * (.7 + .3 * f.c) * _));
        if (this.shove?.phase === "strike" && (this.lungeV = Math.max(this.lungeV, F.punchStep * 1.2)), this.input.aimYaw !== null && this.input.aimYaw !== void 0 && this.state !== II.FALLEN && !u && U > .1) {
            let f = Math.atan2(q.x, q.z) - this.heading;
            f = Math.atan2(Math.sin(f), Math.cos(f)), this.heading += AI(f * 8, -F.aimTurnRate, F.aimTurnRate) * (1 - .5 * (this.sprintK || 0)) * A
        } else if (this.input.aimYaw !== null && this.input.aimYaw !== void 0 && this.state !== II.FALLEN && u) {
            let f = this.input.aimYaw;
            if ((this.punchArm || this.shove || this.input.attack) && this.foe && this.foe.dist < F.punchAssistDist) {
                let EI = this.foeYaw(),
                    nI = EI - f;
                nI = Math.atan2(Math.sin(nI), Math.cos(nI)), Math.abs(nI) < F.punchAssistCone && (f = EI)
            }
            let BA = f - this.heading;
            BA = Math.atan2(Math.sin(BA), Math.cos(BA));
            let pA = F.aimTurnRate * (1 - .6 * (this.sprintK || 0));
            this.heading += AI(BA * 12, -pA, pA) * A
        } else if (this.input.faceYaw != null && U < .3) {
            let f = this.input.faceYaw - this.heading;
            f = Math.atan2(Math.sin(f), Math.cos(f)), this.heading += AI(f * 3, -2.5, 2.5) * A
        } else if (U > .1) {
            let f = Math.atan2(q.x, q.z) - this.heading;
            f = Math.atan2(Math.sin(f), Math.cos(f)), this.heading += AI(f * 2.5, -F.turnRate, F.turnRate) * A
        }
        let QA = fI(0, 1, 0, this.heading),
            oA = aI(QA, {
                x: 0,
                y: 0,
                z: 1
            }),
            mA = aI(QA, {
                x: -1,
                y: 0,
                z: 0
            }),
            _A = this.state;
        if (_A === II.AIR ? this.airVy = Math.min(this.airVy || 0, y.y) : _A !== II.FALLEN && (this.airVy = 0), _A === II.STAND || _A === II.AIR) {
            this.lowT = c < this.comRest * F.fallHeight && M > 0 ? (this.lowT || 0) + A : 0;
            let f = this.lowT > .5 || c < this.comRest * F.fallHeight * .75;
            if (a > F.fallTilt || f) this.fallCause = a > F.fallTilt ? "tilt" : "low", this.setState(II.FALLEN);
            else if (_A === II.STAND && M === 0 && this.stateTime > .15) this.setState(II.AIR);
            else if (_A === II.AIR && M > 0 && this.jumpT <= 0 && this.stateTime > .1) {
                let tA = -(this.airVy || 0);
                if (this.airVy = 0, this.lastLandV = tA, tA > F.crashLand) this.fallCause = "chute", this.setState(II.FALLEN), this.landed = {
                    v: tA,
                    t: this.t
                };
                else {
                    this.setState(II.STAND);
                    for (let BA of this.legs) BA.swing = null;
                    if (tA > F.hardLand) {
                        let BA = (tA - F.hardLand) / (F.crashLand - F.hardLand);
                        this.ctrlLoss = Math.max(this.ctrlLoss || 0, .4 + .6 * BA);
                        for (let pA of this.legs) pA.buckleDur = F.buckleTime * (.6 + BA), pA.buckle = pA.buckleDur;
                        this.landed = {
                            v: tA,
                            t: this.t
                        }
                    }
                }
            } else _A === II.STAND && this.input.jump && M === 2 && this.energy >= F.jumpCost && this.jumpT <= 0 && !this.legs.some(tA => tA.swing) && (this.energy -= F.jumpCost, this.jumpT = F.jumpTime + F.jumpCrouch, this.jumpPhase = "crouch")
        } else if (_A === II.FALLEN) {
            let f = D.linvel(),
                tA = Math.hypot(f.x, f.y, f.z) < 1.2,
                BA = this.input.getup && this.stateTime > .6;
            if (this.ko) this.stateTime > F.koTime && (this.ko = !1, this.hp = F.hpMax, this.stateTime = F.fallenMinTime);
            else if (BA || this.stateTime > F.fallenMinTime && tA) {
                this.getupFail = (this.getupFails || 0) < 2 && this.rng() < F.getupFailChance * I, this.failAt = .35 + this.rng() * .3;
                let pA = aI(s, {
                    x: 0,
                    y: 0,
                    z: 1
                });
                this.heading = Math.atan2(pA.x, pA.z), this.setState(II.GETUP)
            }
        } else if (_A === II.GETUP) {
            let f = this.stateTime / F.getupTime;
            if (this.getupFail && f > this.failAt) this.setState(II.FALLEN), this.stateTime = F.fallenMinTime * .4, this.getupFails = (this.getupFails || 0) + 1;
            else if (f >= 1) {
                let tA = this.legs.every(pA => {
                        let EI = this.jointWorld(pA.hip),
                            nI = pA.foot.rb.translation();
                        return pA.contact && Math.hypot(EI.x - nI.x, EI.z - nI.z) < .3
                    }),
                    BA = this.legs[0].loadS + this.legs[1].loadS > this.mass * C * .7;
                if (a < F.fallTilt * .5 && c > this.comRest * .85 && tA && BA) {
                    this.setState(II.STAND), this.assistT = 1.2, this.stunT = Math.max(this.stunT || 0, .6), this.vDes = {
                        x: 0,
                        z: 0
                    };
                    for (let pA of this.legs) pA.swing = null;
                    this.transfer = null, this.lastSwing = -1
                } else f > 2.2 && this.setState(II.FALLEN)
            }
        }
        this.jumpT = Math.max(0, this.jumpT - A), this.assistT = Math.max(0, this.assistT - A);
        let gA = Math.hypot(w.x - this.vDes.x, w.z - this.vDes.z),
            UA = this.state === II.FALLEN,
            PA = this.muscle ?? 1,
            CI = (UA ? F.fallenStiffness : 1) * (.35 + .65 * PA),
            qA = UA ? 0 : AI((a - 6) / 25 + (gA - .35) * .7, 0, 1),
            QI = this.J.head,
            Cg = aI(this.parts.chest.rb.rotation(), {
                x: 0,
                y: 0,
                z: 1
            }),
            oI = UA ? 0 : Math.asin(AI(-Cg.y, -1, 1));
        this.applyJoint(QI, this.pd(QI, Ag(fI(1, 0, 0, .3 * I * this.n.neck(g) - F.headLevel * oI), fI(0, 0, 1, .25 * I * this.n.neck(g + 17))), A, UA ? .3 : 1), A);
        let kI = this.J.chest,
            NI = !UA && (this.shove || this.arms.some(f => f.phase === "strike" || f.phase === "charge" && !f.hold)),
            DA = (F.spineLean + F.spineSprintLean * (this.sprintK || 0)) * (UA ? 0 : 1) + (this.crouchK || 0) * .25,
            kA = (this.twist || 0) * F.spineTwistShare;
        this.gaitPh !== void 0 && (kA += F.spineGaitTwist * (1 + (this.sprintK || 0)) * Math.sin(2 * Math.PI * this.gaitPh));
        let FA = (this.legs[0].loadS - this.legs[1].loadS) / (this.mass * C),
            bA = UA ? 0 : -AI(FA, -1, 1) * F.spineSway;
        this.applyJoint(kI, this.pd(kI, Ag(fI(0, 1, 0, kA), Ag(fI(1, 0, 0, DA), fI(0, 0, 1, bA))), A, UA ? .15 : this.state === II.GETUP ? .6 : 1, {
            f: F.spineF * (NI ? F.spineBrace : 1 + (F.spineBrace - 1) * F.sprintBrace * (this.sprintK || 0)),
            z: NI ? .7 : F.spineZ + .3 * (this.sprintK || 0),
            max: Lg.spine.max
        }), A);
        let YA = this.parts.chest.rb.rotation();
        this.stepUpper(A, {
            fallen: UA,
            gAll: CI,
            flail: qA,
            d: I,
            t: g,
            qT: YA
        });
        for (let f of this.joints) {
            let tA = on[f.type];
            tA && this.limitTwist(f, tA, A);
            let BA = $J[f.type];
            BA && this.limitSwing(f, BA, A)
        }
        if (UA) {
            for (let f of this.legs) this.applyJoint(f.hip, this.pd(f.hip, fI(1, 0, 0, -.2), A, CI), A), this.applyJoint(f.knee, this.pd(f.knee, fI(1, 0, 0, .4), A, CI), A), this.applyJoint(f.ankle, this.pd(f.ankle, vS(), A, CI), A);
            this.debug = {
                tilt: a,
                h: c,
                speed: Math.hypot(w.x, w.z)
            };
            return
        }
        if (this.state === II.GETUP) {
            this.stepGetup(A, {
                qT: s,
                wT: t,
                tilt: a,
                com: S,
                qH: QA,
                fwd: oA
            }), this.debug = {
                tilt: a,
                h: c,
                speed: Math.hypot(w.x, w.z)
            };
            return
        }
        if (this.state === II.STAND && this.rng() < F.staggerRate * I * A) {
            let f = this.rng() * 6.283,
                tA = F.staggerForce * I * (.5 + this.rng()),
                BA = D.linvel();
            D.setLinvel({
                x: BA.x + Math.cos(f) * tA,
                y: BA.y,
                z: BA.z + Math.sin(f) * tA
            }, !0)
        }
        for (let f of this.legs) {
            let tA = (f.s > 0 ? this.n.legL : this.n.legR)(g);
            if (f.strength = F.legStrength * (1 - I * F.legWobble * (.5 + .5 * tA)), f.buckle > 0) {
                f.buckle -= A;
                let BA = f.buckle / f.buckleDur;
                f.strength *= IQ(1, F.buckleDepth, Math.sin(Math.PI * (1 - BA)))
            }
        }
        if (this.state === II.STAND && this.rng() < (F.buckleRate * I + F.weakBuckle * Math.max(0, .5 - (this.muscle ?? 1))) * A) {
            let f = this.legs[0].loadS > this.legs[1].loadS ? this.legs[0] : this.legs[1];
            f.buckle <= 0 && !f.swing && (f.buckleDur = F.buckleTime * (.6 + this.rng() * .8), f.buckle = f.buckleDur)
        }
        let SI = Math.sqrt(Math.max(c, .3) / C),
            ZA = {
                x: S.x + w.x * SI,
                y: 0,
                z: S.z + w.z * SI
            },
            cI = this.legs.map(f => f.foot.rb.translation()),
            rI = this.legs.filter(f => !f.swing && f.contact),
            uI = this.legs.find(f => f.swing),
            m = (f, tA, BA) => {
                let pA = {
                        x: BA.x - tA.x,
                        z: BA.z - tA.z
                    },
                    EI = {
                        x: f.x - tA.x,
                        z: f.z - tA.z
                    },
                    nI = pA.x * pA.x + pA.z * pA.z,
                    OI = nI > 1e-6 ? AI((EI.x * pA.x + EI.z * pA.z) / nI, 0, 1) : 0;
                return Math.hypot(EI.x - pA.x * OI, EI.z - pA.z * OI)
            },
            gg = 0;
        if (rI.length === 2) gg = m(ZA, cI[0], cI[1]);
        else if (rI.length === 1) {
            let f = rI[0].foot.rb.translation();
            gg = Math.hypot(ZA.x - f.x, ZA.z - f.z)
        }
        let wI = Math.hypot(this.vDes.x, this.vDes.z) > .2,
            vI = (this.ctrlLoss || 0) > F.stuckFeet,
            lA = Math.max(Math.hypot(w.x, w.z), Math.hypot(this.vDes.x, this.vDes.z)),
            sg = F.gaitClock && this.state === II.STAND && this.jumpT <= 0 && !vI && !this.transfer && (wI || this.gaitPh !== void 0 && lA > .35);
        if (sg) {
            let f = AI(F.cadence0 + F.cadenceK * lA, F.cadence0, F.cadenceMax),
                tA = AI(F.swingFrac0 + F.swingFracK * lA, F.swingFrac0, F.swingFracMax);
            if (this.gaitPh === void 0) {
                let BA = this.legs[0].loadS < this.legs[1].loadS ? 0 : 1;
                this.gaitPh = BA === 0 ? 0 : .5
            }
            this.gaitPh = (this.gaitPh + f * A) % 1, this.gaitF = f, this.gaitSF = tA, this.legs.forEach((BA, pA) => {
                let EI = (this.gaitPh + .5 * pA) % 1,
                    nI = EI < tA;
                nI && !BA.swing && (this.startSwing(BA), BA.swing.gait = !0), BA.swing && BA.swing.gait && (nI ? (BA.swing.T = tA / f, BA.swing.t = EI / f) : (BA.swing = null, this.lastSwing = pA, this.dsTimer = 0, this.lastStepEnd = this.t))
            })
        } else if (this.gaitPh !== void 0) {
            this.gaitPh = void 0;
            for (let f of this.legs) f.swing && f.swing.gait && (f.swing.gait = !1)
        }
        if (!sg && this.state === II.STAND && !uI && this.jumpT <= 0 && !vI) {
            this.dsTimer += A;
            let f = !1;
            if (wI && !this.transfer && this.lastSwing !== null && this.lastSwing >= 0) {
                let BA = this.legs[this.lastSwing === 0 ? 1 : 0],
                    pA = this.legs[this.lastSwing];
                if (!BA.swing && (!pA.swing || !BA.contact)) {
                    let EI = Math.hypot(w.x, w.z),
                        nI = BA.foot.rb.translation(),
                        OI = this.jointWorld(BA.hip),
                        hg = EI > .3 ? -((nI.x - OI.x) * w.x + (nI.z - OI.z) * w.z) / EI : 0,
                        Vg = F.gaitHandoff * AI(1 - (EI - 1.5) / 1.5, 0, 1),
                        Qg = pA.contact && pA.loadS > this.mass * C * Vg;
                    (this.dsTimer > this.gaitDS() && Qg || hg > F.liftBehind || !BA.contact) && (this.startSwing(BA), f = !0)
                }
            }
            let tA = !wI && gg > F.stepTrigger || wI && (this.lastSwing === null || this.lastSwing < 0) && this.dsTimer > this.gaitDS();
            if (!f && tA && rI.length === 2 && this.dsTimer > F.doubleSupport * .5) {
                let BA = {
                        x: (cI[0].x + cI[1].x) / 2,
                        z: (cI[0].z + cI[1].z) / 2
                    },
                    pA = (ZA.x - BA.x) * -mA.x + (ZA.z - BA.z) * -mA.z,
                    EI = (ZA.x - BA.x) * oA.x + (ZA.z - BA.z) * oA.z,
                    nI, OI = this.t - (this.lastStepEnd ?? -9) < .7;
                if ((wI || OI) && this.lastSwing !== null && this.lastSwing >= 0 ? nI = this.legs[this.lastSwing === 0 ? 1 : 0] : nI = this.legs[0].loadS < this.legs[1].loadS ? this.legs[0] : this.legs[1], !this.transfer) {
                    let hg = this.legs.find(SC => SC !== nI),
                        Vg = F.gaitHandoff * AI(1 - (Math.hypot(w.x, w.z) - 1.5) / 1.5, 0, 1),
                        Qg = Vg <= 0 || hg.contact && hg.loadS > this.mass * C * Vg;
                    wI ? (Qg || gg > F.stepTrigger * 3) && this.startSwing(nI) : gg > F.stepTrigger * 2.2 ? this.startSwing(nI) : this.transfer = {
                        leg: nI,
                        t: 0
                    }
                }
            }
        } else this.dsTimer = 0;
        if (this.transfer) {
            let f = this.transfer;
            f.t += A;
            let tA = this.legs.find(nI => nI !== f.leg),
                BA = tA.foot.rb.translation(),
                pA = Math.abs((S.x - BA.x) * mA.x + (S.z - BA.z) * mA.z),
                EI = tA.loadS > this.mass * C * F.transferLoad || pA < .035;
            this.state !== II.STAND || this.jumpT > 0 ? this.transfer = null : (EI || f.t > F.transferTime || gg > F.stepTrigger * 2.2) && (this.startSwing(f.leg), this.transfer = null)
        }
        let jA = this.legs.filter(f => !f.swing && (f.contact || this.jumpT > 0)),
            hI = jA.reduce((f, tA) => f + Math.max(tA.loadS, 0), 0);
        for (let f of this.legs) f.w = 0;
        if (jA.length === 1) jA[0].w = 1;
        else if (jA.length === 2) {
            let f = jA[0].foot.rb.translation(),
                tA = jA[1].foot.rb.translation(),
                BA = {
                    x: tA.x - f.x,
                    z: tA.z - f.z
                },
                pA = BA.x * BA.x + BA.z * BA.z,
                EI = pA > 1e-4 ? AI(((S.x - f.x) * BA.x + (S.z - f.z) * BA.z) / pA, 0, 1) : .5;
            jA[0].w = 1 - EI, jA[1].w = EI
        }
        let L = this.comRest - F.crouch - .06 * I * (.5 + .5 * this.n.legL(g * .5)),
            N = this.jumpT > F.jumpTime;
        N && (L -= .32);
        let V = this.mass + this.heldMass(),
            hA = V * C + F.heightK * (L - c) - F.heightD * y.y;
        this.jumpT > 0 && !N && (hA = V * C * (1 + F.jumpPush));
        let EA = 0,
            KA = 0;
        for (let f of jA) {
            let tA = f.foot.rb.translation();
            EA += tA.x * f.w, KA += tA.z * f.w
        }
        let JA = jA.length && !wI ? F.centerK : 0;
        if (this.transfer) {
            let f = this.legs.find(tA => tA !== this.transfer.leg).foot.rb.translation();
            EA = f.x, KA = f.z, JA = F.transferK
        }
        let IA = this.transfer ? F.transferD : wI ? 2.5 : F.centerD,
            AA = {
                x: ((this.vDes.x - w.x) * IA + JA * (EA - S.x)) * this.mass,
                y: 0,
                z: ((this.vDes.z - w.z) * IA + JA * (KA - S.z)) * this.mass
            };
        U > .1 && (this.lastWalkT = this.t);
        let rA = this.t - (this.lastWalkT ?? -9) < F.brakeMemory && U < .1 && SQ(AA, w) < 0 && Math.hypot(w.x, w.z) < F.walkSpeed * 1.3;
        AA = OC(AA, this.mass * (rA ? F.brakeForce : F.moveForce * (1 + F.sprintLegPush * (this.sprintK || 0))));
        let x = {
                x: AA.x,
                y: Math.max(0, hA),
                z: AA.z
            },
            CA = 0;
        for (let f of this.arms) f.phase === "charge" ? CA += f.s * F.slapTwist * Ng(f.c) : f.phase === "strike" && (CA -= f.s * F.slapTwist * 1.2 * f.c * Ng(Math.min(1, f.t / f.T)));
        let $ = this.arms.some(f => f.phase === "strike");
        this.twist = (this.twist || 0) + (CA - (this.twist || 0)) * Math.min(1, A * ($ ? 30 : 10));
        let RA = fI(0, 1, 0, this.heading + this.twist * (1 - F.spineTwistShare)),
            yA = F.leanNoise * I,
            cA = Math.hypot(this.vDes.x, this.vDes.z) || 1,
            zA = Math.min(F.leanMax, F.leanVel * cA) + F.sprintLeanAng * (this.sprintK || 0) * Math.min(1, cA / 1.5),
            KI = {
                x: this.vDes.x / cA * zA,
                y: 0,
                z: this.vDes.z / cA * zA
            },
            aA = yA * this.n.leanX(g) + KI.x,
            BI = yA * this.n.leanZ(g) + KI.z,
            UI = jI({
                x: aA,
                y: 1,
                z: BI
            }),
            HA = (() => {
                let f = NC(gQ, UI),
                    tA = lC(f);
                return tA < 1e-6 ? vS() : fI(f.x / tA, f.y / tA, f.z / tA, Math.asin(AI(tA, -1, 1)))
            })(),
            bI = Ag(HA, RA),
            Kg = ye(Ag(bI, AC(s))),
            QQ = {
                x: F.trunkK * Kg.x - F.trunkD * t.x,
                y: F.trunkK * .5 * Kg.y - F.trunkD * .5 * t.y,
                z: F.trunkK * Kg.z - F.trunkD * t.z
            };
        QQ = OC(QQ, F.trunkMax);
        let le = {
            x: 0,
            y: 0,
            z: 0
        };
        for (let f of this.legs) {
            let tA = this.jointWorld(f.hip);
            if (f.swing) {
                let BA = f.swing;
                if (BA.gait || (BA.t += A), !BA.gait && BA.t / BA.T < .45 && f.loadS > this.mass * C * F.swingAbortLoad) {
                    f.swing = null, this.dsTimer = 0, this.aborts = (this.aborts || 0) + 1;
                    continue
                }
                let pA = AI(BA.t / BA.T, 0, 1),
                    EI = this.stepTarget(f, S, w, SI, oA, mA, cI);
                if (BA.target = EI, BA.gTt === void 0 || this.t - BA.gTt > .03) {
                    let O = this.rayN({
                            x: EI.x,
                            y: tA.y,
                            z: EI.z
                        }, 2.2),
                        Z = O ? tA.y - O.toi : n;
                    BA.gN = O ? O.n : null, Math.abs(Z - n) > .38 && (Z = n, BA.gN = null), BA.gT = Z, BA.gTt = this.t
                }
                let nI = this.footQ(QA, BA.gN),
                    OI = IQ(n, BA.gT, Ng(Math.min(1, pA / .7))),
                    hg = Math.max(0, BA.gT - n),
                    Vg = Ng(pA / .8);
                BA.startRel || (BA.startRel = {
                    x: BA.start.x - tA.x,
                    z: BA.start.z - tA.z
                });
                let Qg = tA.x + BA.startRel.x,
                    SC = tA.z + BA.startRel.z,
                    pC = Math.min(1, Math.max(0, (Math.hypot(w.x, w.z) - 1.5) / 2.5));
                if (pC > .05) {
                    let O = Ng(Math.min(1, pA / .9)),
                        Z = tA.x + w.x * .02,
                        GA = tA.z + w.z * .02,
                        OA = (1 - O) * (1 - O) * Qg + 2 * O * (1 - O) * Z + O * O * EI.x,
                        NA = (1 - O) * (1 - O) * SC + 2 * O * (1 - O) * GA + O * O * EI.z,
                        fA = OI + .08 + (F.stepHeight + F.sprintKnee * pC + hg * .6) * Math.sin(Math.PI * Math.min(pA, .85) / .85),
                        WA = MD(tA, {
                            x: OA,
                            y: fA,
                            z: NA
                        }, oA),
                        yI = F.steerReact * (1 - F.sprintSwingReact * pC);
                    this.steer(f.hip, this.clampTwistWorld(WA.q, s, on.hip * .8), A, 1, F.swingMaxW * (1 + .6 * pC), F.swingTau, F.steerMaxTorque, yI), this.steer(f.knee, Ag(WA.q, fI(1, 0, 0, WA.k)), A, 1, F.swingMaxW * (1 + .6 * pC), F.swingTau, F.steerMaxTorque, yI), this.steer(f.ankle, nI, A, .5), BA.sprintPath = !0
                } else BA.sprintPath = !1;
                let TQ = {
                    x: IQ(Qg, EI.x, Vg),
                    y: OI + .08 + (F.stepHeight * (1 + 1.2 * (this.sprintK || 0)) + hg * .6) * Math.sin(Math.PI * Math.min(pA, .85) / .85) - .015 * Ng((pA - .8) / .2),
                    z: IQ(SC, EI.z, Vg)
                };
                if (!BA.sprintPath) {
                    let O = MD(tA, TQ, oA);
                    this.steer(f.hip, this.clampTwistWorld(O.q, s, on.hip * .8), A), this.steer(f.knee, Ag(O.q, fI(1, 0, 0, O.k)), A), this.steer(f.ankle, nI, A, .5)
                }
                let hE = f.foot.rb.translation(),
                    R = Math.hypot(w.x, w.z),
                    T = R < .5 || ((hE.x - tA.x) * w.x + (hE.z - tA.z) * w.z) / R > -(F.landBehind + F.landBehindV * Math.max(0, R - 2)),
                    z = .6 + F.sprintMinU * (this.sprintK || 0);
                !BA.gait && (pA > z && T && (f.contact || f.loadS > this.mass * C * .15) || BA.t > BA.T * 1.6) && (f.swing = null, this.lastSwing = this.legs.indexOf(f), this.dsTimer = 0, this.lastStepEnd = this.t)
            }
        }
        for (let f of this.legs) {
            if (f.swing || !f.contact) {
                f.anchor = null;
                continue
            }
            let tA = f.foot.rb,
                BA = tA.translation(),
                pA = tA.linvel();
            {
                let pC = Math.hypot(w.x, w.z),
                    TQ = this.jointWorld(f.hip);
                if (pC > .4 && -((BA.x - TQ.x) * w.x + (BA.z - TQ.z) * w.z) / pC > F.footLockBehind) {
                    f.anchor = null;
                    continue
                }
            }
            f.anchor || (f.anchor = {
                x: BA.x,
                z: BA.z
            });
            let EI = f.anchor.x - BA.x,
                nI = f.anchor.z - BA.z;
            if (Math.hypot(EI, nI) > .08) {
                f.anchor = {
                    x: BA.x,
                    z: BA.z
                };
                continue
            }
            let OI = f.foot.mass + f.shin.mass * .5,
                hg = {
                    x: (EI * F.footLockK - pA.x) * OI,
                    z: (nI * F.footLockK - pA.z) * OI
                },
                Vg = AI(1 - (Math.hypot(w.x, w.z) - F.footLockSpeed) / .8, 0, 1),
                Qg = F.footGrip * Vg * Math.max(f.loadS, F.footMinLoad * this.mass * C * (this.ctrl || 0)) * A,
                SC = Math.hypot(hg.x, hg.z);
            SC > Qg && (hg = {
                x: hg.x * Qg / SC,
                z: hg.z * Qg / SC
            }), tA.applyImpulse({
                x: hg.x,
                y: 0,
                z: hg.z
            }, !0)
        }
        for (let f of this.legs) {
            if (f.swing) continue;
            let tA = this.jointWorld(f.hip),
                BA = this.jointWorld(f.knee),
                pA = this.jointWorld(f.ankle),
                EI = f.strength * (.45 + .55 * (this.muscle ?? 1)),
                nI = F.kneeBend * (1 - .5 * (this.sprintK || 0)) + (N ? 1.4 : 0) + (f.buckle > 0 ? .6 : 0);
            if (this.applyJoint(f.knee, this.pd(f.knee, fI(1, 0, 0, nI), A, EI, Lg.kneeStance), A), !f.contact) {
                let WA = MD(tA, {
                    x: tA.x,
                    y: tA.y - .8,
                    z: tA.z
                }, oA);
                this.applyJoint(f.hip, this.pd(f.hip, WA.q, A, .6, Lg.hip, !0), A), this.applyJoint(f.ankle, this.pd(f.ankle, QA, A, .6, Lg.ankle, !0), A);
                continue
            }
            this.applyJoint(f.ankle, this.pd(f.ankle, this.footQ(QA, f.gn), A, .4, Lg.ankle, !0), A);
            let OI = 1 - Math.min(1, f.w * 2.2);
            if (OI > .02) {
                let WA = MD(tA, pA, oA);
                this.applyJoint(f.hip, this.pd(f.hip, WA.q, A, OI * .6, Lg.hip, !0, .15), A)
            }
            if (f.w <= 0) continue;
            let hg = vA(x, f.w * EI);
            f.dbgFy = hg.y, f.dbgAxisY = zI(tA, pA).y;
            let Vg = zI(tA, pA),
                Qg = vA(Vg, Math.max(hg.y, 0) / Math.max(Vg.y, .3)),
                SC = Qg.x * w.x + Qg.z * w.z < 0,
                pC = Math.hypot(Qg.x, Qg.z),
                TQ = Qg.y * (SC ? F.legPushTan * (1 - F.sprintNoBrake * (this.sprintK || 0)) : F.legPushTan + F.sprintPushTan * (this.sprintK || 0));
            pC > TQ && (Qg = {
                x: Qg.x * TQ / pC,
                y: Qg.y,
                z: Qg.z * TQ / pC
            });
            let hE = NC(zI(tA, BA), Qg),
                R = NC(zI(tA, pA), vA(AA, f.w * EI * F.ankleHoriz)),
                T = f.foot.rb.rotation(),
                z = aI(AC(T), R),
                O = Math.max(Math.min(hg.y, f.loadS), 0) * F.ankleShare;
            R = aI(T, {
                x: AI(z.x, -O * Dn, O * Dn),
                y: 0,
                z: AI(z.z, -O * .05, O * .05)
            }), this.applyJoint(f.ankle, vA(R, -1), A), this.applyJoint(f.knee, vA(hE, -1), A);
            let Z = vA(LI(QQ, vA(OC(le, 300), F.swingComp)), -f.w),
                GA = Math.max(f.loadS, 0),
                OA = 5 + .05 * GA,
                NA = AI(SQ(Z, gQ), -OA, OA),
                fA = LI(zI(Z, vA(gQ, SQ(Z, gQ))), vA(gQ, NA));
            this.applyJoint(f.hip, OC(fA, 30 + F.hipGrip * GA), A)
        }
        let BB = Math.min(1.5, F.assist + Math.min(1, this.assistT) * .5) * (jA.length ? 1 : .3);
        if (BB > 0) {
            let f = NC(e, UI);
            D.applyTorqueImpulse(vA(OC({
                x: 900 * f.x - 90 * t.x,
                y: 0,
                z: 900 * f.z - 90 * t.z
            }, 400), BB * A), !0);
            let tA = Math.max(0, Math.hypot(w.x, w.z) - Math.max(Math.hypot(this.vDes.x, this.vDes.z), .3) * 1.5),
                BA = OC({
                    x: AA.x,
                    y: 0,
                    z: AA.z
                }, this.mass * (rA ? Math.min(F.assistPush, F.brakeForce) : F.assistPush) * (1 + 2 * Math.min(1, tA))),
                pA = aI(s, {
                    x: 0,
                    y: 0,
                    z: 1
                }),
                EI = this.heading + (this.twist || 0) * (1 - F.spineTwistShare) - Math.atan2(pA.x, pA.z);
            EI = Math.atan2(Math.sin(EI), Math.cos(EI)), D.applyTorqueImpulse({
                x: 0,
                y: AI(F.yawK * EI - F.yawD * t.y, -120, 120) * BB * A,
                z: 0
            }, !0), D.applyImpulse(vA(BA, BB * A), !0);
            let nI = this.comRest - F.crouch - .08 - c;
            if (nI > 0 && this.jumpT <= 0 && jA.length) {
                let OI = Math.min(this.mass * C * F.rescueLift, nI * this.mass * 40 - y.y * this.mass * 4) * BB;
                D.applyImpulse({
                    x: 0,
                    y: OI * A,
                    z: 0
                }, !0), this.dbgRescue = (this.dbgRescue || 0) + OI * A
            }
        }
        this.ctrlLoss = Math.max(0, (this.ctrlLoss || 0) - A);
        let Uw = 1 - AI((a - F.ctrlTiltFade) / 20, 0, 1),
            qB = this.shove || this.arms.some(f => f.phase === "strike" || f.phase === "recover" && f.t < .3) ? 0 : AI((Math.hypot(w.x - this.vDes.x, w.z - this.vDes.z) - F.ctrlShoveTol) / F.ctrlShoveTol, 0, 1);
        if (qB > .5 && (this.ctrlLoss = Math.max(this.ctrlLoss || 0, .3 * qB)), qB > 0) {
            let f = Math.min(1, A * 10) * qB;
            this.vDes.x += (w.x - this.vDes.x) * f, this.vDes.z += (w.z - this.vDes.z) * f
        }
        let aC = F.control * Math.pow(this.muscle ?? 1, F.muscleCtrlPow) * Uw * (1 - qB) * (1 - Math.min(1, this.ctrlLoss / .4)) * (jA.length ? 1 : .35) * (1 - .5 * Math.min(1, this.stunT || 0));
        if (this.ctrl = aC, aC > 0 && this.jumpT <= 0) {
            let f = NC(e, UI);
            D.applyTorqueImpulse(vA(OC({
                x: F.ctrlUpK * f.x - F.ctrlUpD * t.x,
                y: 0,
                z: F.ctrlUpK * f.z - F.ctrlUpD * t.z
            }, F.ctrlUpMax), aC * A), !0);
            let tA = aI(s, {
                    x: 0,
                    y: 0,
                    z: 1
                }),
                BA = this.heading + (this.twist || 0) * (1 - F.spineTwistShare) - Math.atan2(tA.x, tA.z);
            BA = Math.atan2(Math.sin(BA), Math.cos(BA)), D.applyTorqueImpulse({
                x: 0,
                y: AI(F.ctrlYawK * BA - F.ctrlYawD * t.y, -400, 400) * aC * A,
                z: 0
            }, !0);
            let pA = this.mass + this.heldMass(),
                EI = this.lungeV || 0,
                nI = Math.sin(this.heading) * EI,
                OI = Math.cos(this.heading) * EI,
                hg = F.ctrlVelK * (1 - (1 - F.sprintCtrlV) * (this.sprintK || 0)),
                Vg = OC({
                    x: (this.vDes.x + nI - w.x) * hg * pA,
                    y: 0,
                    z: (this.vDes.z + OI - w.z) * hg * pA
                }, pA * F.ctrlAccel);
            D.applyImpulse(vA(Vg, aC * A), !0);
            let Qg = L - c - (this.onSlope ? 0 : F.ctrlLiftMargin);
            if (Qg > 0) {
                let SC = AI(Qg * pA * 60 - y.y * pA * 6, 0, pA * C * F.ctrlLift * (this.onSlope ? 1.4 : 1)) * aC;
                D.applyImpulse({
                    x: 0,
                    y: SC * A,
                    z: 0
                }, !0), this.dbgLift = (this.dbgLift || 0) + SC * A
            }
        }
        this.debug = {
            tilt: a,
            h: c,
            speed: Math.hypot(w.x, w.z),
            cp: ZA,
            cpOut: gg,
            F: x,
            ctrl: aC
        }
    }
    stepUpper(A, I) {
        let {
            fallen: g
        } = I, C = this.state === II.STAND || this.state === II.AIR, B = this.input, E = !!B.attack, i = E && !this._atkPrev;
        this._atkPrev = E, E || (this._atkUsed = !1);
        let o = this._press = {
                L: !!B.slapL,
                R: !!B.slapR
            },
            D = this.arms.some(S => S.hold);
        this.shove && (!C || g) && (this.shove = null);
        let s = this.parts.trunk.rb.linvel(),
            t = Math.hypot(s.x, s.z),
            e = (this.sprintK || 0) > .5 && t > F.shoveSpeed,
            a = this.arms.every(S => S.phase === "idle" || S.phase === "charge" && S.t < .3);
        if (!this.shove && C && !this.carry && !D && a && (B.push || o.L && o.R || i && e)) {
            for (let S of this.arms) S.phase === "charge" && (this.energy += S.c * F.slapCost), S.phase = "push", S.t = 0, S.c = 0, S.hit = !1;
            this.shove = {
                phase: "charge",
                t: 0,
                c: 0,
                hit: !1
            }, this.punchArm = null
        }
        if (this.shove) {
            this.stepPush(A, I, !!B.push || o.L && o.R || E);
            return
        }
        if (this.carry) {
            this.stepCarry(A, I, E || o.L || o.R);
            return
        }
        if (this.drag) {
            this.stepDrag(A, I, E);
            return
        }
        if (E) {
            let S = this.arms.find(w => w.hold && w.phase !== "drink"),
                y = S && S.hold.obj.full && (S.hold.obj.kind === "verre" || S.hold.obj.kind === "bouteille");
            S && y ? (i && !this.autoDrink && (this.autoDrink = S), this._atkUsed = !0) : S && !this._atkUsed ? o[S.side] = !0 : (i && !this.punchArm && C && this.arms.every(w => w.phase === "idle" || w.phase === "recover") && (this.punchArm = this.chooseFist()), this.punchArm && (o[this.punchArm.side] = !0))
        }
        this.punchArm && !E && this.punchArm.phase === "idle" && this.punchArm.t > .05 && (this.punchArm = null);
        for (let S of this.arms) this.stepArm(S, A, I)
    }
    fistPreview() {
        this._previewOnly = !0;
        let A = this.chooseFist();
        return this._previewOnly = !1, A
    }
    chooseFist() {
        let A = this.parts.chest.rb.rotation(),
            I = aI(A, {
                x: 0,
                y: 0,
                z: 1
            }),
            g = aI(A, gQ),
            C = this.heading - Math.atan2(I.x, I.z);
        C = Math.atan2(Math.sin(C), Math.cos(C));
        let B = {
                x: -Math.cos(this.heading),
                y: 0,
                z: Math.sin(this.heading)
            },
            E = SQ(g, B),
            i = this.parts.trunk.rb.angvel().y,
            o = this.parts.trunk.rb.linvel(),
            D = o.x * B.x + o.z * B.z,
            s = F.fistTwistK * C + F.fistLeanK * E + F.fistTurnK * i - F.fistStepK * D;
        if (this._previewOnly) return Math.abs(s) < F.fistDead ? this.lastFist === "R" ? "L" : "R" : s > 0 ? "R" : "L";
        let t;
        return Math.abs(s) < F.fistDead ? t = this.lastFist === "R" ? "L" : "R" : t = s > 0 ? "R" : "L", this.lastFist = t, this.fistInfo = {
            S: s,
            side: t,
            rel: C,
            leanR: E,
            yawRate: i,
            t: this.t
        }, this.arms.find(e => e.side === t)
    }
    qHead() {
        return fI(0, 1, 0, this.heading + (this.twist || 0))
    }
    turnToward(A, I, g) {
        let C = A - this.heading;
        C = Math.atan2(Math.sin(C), Math.cos(C)), this.heading += AI(C, -I * g, I * g)
    }
    foeYaw() {
        if (!this.foe) return null;
        let A = this.parts.chest.rb.translation();
        return Math.atan2(this.foe.chest.x - A.x, this.foe.chest.z - A.z)
    }
    angTo(A) {
        let I = A - this.heading;
        return Math.abs(Math.atan2(Math.sin(I), Math.cos(I)))
    }
    stepPush(A, I, g) {
        let C = this.shove;
        if (C.t += A, C.phase === "charge") {
            if (g) {
                let i = Math.min(A / F.pushChargeTime, 1 - C.c, this.energy / F.pushCost);
                i > 0 && (C.c += i, this.energy -= i * F.pushCost)
            } else C.phase = "strike", C.t = 0, C.c = Math.max(C.c, .2);
            let E = this.foeYaw();
            this.input.aimYaw == null && E !== null && this.foe.dist < 2.5 && this.angTo(E) < 1 && this.turnToward(E, 3, A)
        } else if (C.phase === "strike" && (C.hit || C.t > F.pushTime + .12)) C.phase = "recover", C.t = 0;
        else if (C.phase === "recover" && C.t > .3) {
            this.shove = null;
            for (let E of this.arms) E.phase = "idle", E.t = 0;
            return
        }
        for (let E of this.arms) E.phase = C.phase === "strike" ? "push" : "pushc";
        let B = this.qHead();
        for (let E of this.arms) {
            let i = E.s,
                o, D, s;
            if (C.phase === "charge") {
                let t = Ng(Math.min(1, C.t / .2));
                o = jI({
                    x: i * .45,
                    y: -.35 - .2 * (1 - t),
                    z: .35 - .25 * C.c
                }), D = 2, s = 9
            } else C.phase === "strike" ? (o = jI({
                x: i * .17,
                y: -.08,
                z: 1
            }), D = .05, s = F.slapSpeedMin + 8 * C.c) : (o = jI({
                x: i * .3,
                y: -.6,
                z: .6
            }), D = .8, s = 5);
            this.steerArm(E, o, D, s, B, A, C.phase === "strike" ? 1 + C.c : .6, .3)
        }
        if (C.phase === "strike" && C.t < F.pushTime) {
            let E = aI(B, {
                x: 0,
                y: 0,
                z: 1
            });
            this.parts.trunk.rb.applyImpulse(vA({
                x: E.x,
                y: 0,
                z: E.z
            }, this.mass * F.pushLunge * (.4 + .6 * C.c) * A), !0)
        }
    }
    stepCarry(A, {
        fallen: I,
        qT: g
    }, C) {
        let B = this.carry,
            E = this.input;
        B.t += A;
        let i = this.state === II.STAND || this.state === II.AIR;
        if (B.phase === "hold" && C && i && (B.phase = "charge", B.t = 0, B.c = 0, B.aimYaw = null), B.phase === "charge")
            if (!i) B.phase = "hold", B.t = 0;
            else if (C) {
            let y = Math.min(A / F.throw2ChargeTime, 1 - B.c, this.energy / F.throw2Cost);
            y > 0 && (B.c += y, this.energy -= y * F.throw2Cost), E.aimYaw !== null && E.aimYaw !== void 0 && (B.aimYaw = E.aimYaw);
            let w = B.aimYaw;
            if (w === null) {
                let M = this.foeYaw();
                M !== null && this.foe.dist < 9 && this.angTo(M) < .8 && (w = M)
            }
            w !== null && this.turnToward(w, 4, A), B.yaw = w
        } else B.phase = "throw", B.t = 0, B.c = Math.max(B.c, .25);
        let o = {
                x: 0,
                y: -.24,
                z: .5
            },
            D = {
                x: 0,
                y: .61,
                z: -.05
            },
            s = {
                x: 0,
                y: .41,
                z: .55
            },
            t = o;
        if (B.phase === "charge" && (t = LI(vA(o, 1 - Ng(Math.min(1, B.t / .35))), vA(D, Ng(Math.min(1, B.t / .35))))), B.phase === "throw") {
            let y = Ng(Math.min(1, B.t / F.throw2Time));
            t = LI(vA(D, 1 - y), vA(s, y))
        }
        if (B.anchor = LI(B.anchor, vA(zI(t, B.anchor), Math.min(1, A * (B.phase === "throw" ? 40 : 14)))), B.joint.setAnchor1(B.anchor), B.phase === "throw" && B.t >= F.throw2Time * .8 && !B.released) {
            B.released = !0;
            let y = B.yaw ?? this.heading,
                w = F.throw2Speed * (.35 + .65 * B.c) / Math.pow(Math.max(1, B.obj.mass), .3),
                M = AI(F.throw2Loft + (E.aimPitch || 0) * .8, .05, .9),
                n = {
                    x: Math.sin(y) * w * Math.cos(M),
                    y: Math.sin(M) * w,
                    z: Math.cos(y) * w * Math.cos(M)
                };
            this.releaseReq = {
                carry: !0,
                vel: n,
                c: B.c
            }
        }
        let e = B.obj,
            a = e.rb.rotation(),
            S = e.rb.translation();
        for (let y of this.arms) {
            let w = LI(S, aI(a, {
                    x: y.s * B.gx,
                    y: B.gy,
                    z: 0
                })),
                M = this.jointWorld(y.shoulder),
                n = aI(AC(g), zI(w, M)),
                K = lC(n);
            y.phase = "carry", this.armPose(y, jI(n), AI((.72 - K) * 4, .15, 1.9), g, A, I ? .3 : 3)
        }
    }
    sitOn(A, I, g) {
        let C = A.rb.rotation(),
            B = A.rb.translation(),
            E = this.parts.trunk.rb.translation(),
            i = LI(B, aI(C, A.seatTop)),
            o = I.createRigidBody(g.RigidBodyDesc.fixed().setTranslation(i.x, i.y, i.z)),
            D = zI({
                x: E.x,
                y: E.y + .1,
                z: E.z
            }, i),
            s = I.createImpulseJoint(g.JointData.spherical(D, {
                x: 0,
                y: -.1,
                z: 0
            }), o, this.parts.trunk.rb, !0);
        s.setContactsEnabled(!1);
        for (let t of A.colliders) t.setCollisionGroups(bC($g.STATIC, 65535 & ~this.bit));
        A.occupant = this, this.seat = {
            chair: A,
            joint: s,
            world: I,
            yaw: A.seatYaw,
            anchor: D,
            top: {
                x: 0,
                y: 0,
                z: 0
            },
            body: o,
            seatW: i,
            chair0: {
                ...B
            }
        }, this.heading = A.seatYaw, this.setState(II.STAND), this.state = "assis"
    }
    standUp() {
        let A = this.seat;
        if (!A) return;
        A.world.removeImpulseJoint(A.joint, !0), A.world.removeRigidBody(A.body);
        for (let g of A.chair.colliders) g.setCollisionGroups(bC($g.STATIC, 65535));
        A.chair.occupant = null, this.seat = null;
        let I = {
            x: Math.sin(this.heading),
            z: Math.cos(this.heading)
        };
        this.parts.trunk.rb.applyImpulse({
            x: I.x * this.mass * .6,
            y: this.mass * 1.2,
            z: I.z * this.mass * .6
        }, !0), this.getupFail = !1, this.setState(II.GETUP), this.stateTime = F.getupTime * (this.standUpFrom ?? .7)
    }
    stepSeated(A, I, g) {
        let C = this.seat,
            B = this.parts.trunk.rb;
        C.anchor = LI(C.anchor, vA(zI(C.top, C.anchor), Math.min(1, A * 2.5))), C.joint.setAnchor1(C.anchor);
        let E = C.yaw;
        if (this.input.lookAt) {
            let K = B.translation();
            E = Math.atan2(this.input.lookAt.x - K.x, this.input.lookAt.z - K.z)
        }
        let i = E - C.yaw;
        i = Math.atan2(Math.sin(i), Math.cos(i)), i = AI(i, -1.2, 1.2), this.heading = C.yaw + i;
        let o = B.rotation(),
            D = fI(0, 1, 0, C.yaw + i * .25),
            s = ye(Ag(D, AC(o))),
            t = B.angvel(),
            e = this.muscle ?? 1;
        B.applyTorqueImpulse(vA(OC({
            x: 900 * s.x - 90 * t.x,
            y: 300 * s.y - 40 * t.y,
            z: 900 * s.z - 90 * t.z
        }, 900 * e), A), !0);
        let a = this.input.emote === "cheer" ? -.1 : this.input.emote === "cover" ? .35 : .08 + .05 * Math.sin(g * .7);
        this.applyJoint(this.J.chest, this.pd(this.J.chest, Ag(fI(0, 1, 0, i * .65), fI(1, 0, 0, a)), A, .9 * e, {
            f: 3,
            z: .7,
            max: Lg.spine.max
        }), A);
        let S = this.J.head;
        this.applyJoint(S, this.pd(S, Ag(fI(0, 1, 0, i * .3), fI(1, 0, 0, .15 * Math.sin(g * 1.3 + this.index) * (this.input.emote === "chat" ? 1 : .3))), A, e), A);
        let y = {
            x: Math.sin(C.yaw),
            y: 0,
            z: Math.cos(C.yaw)
        };
        for (let K of this.legs) {
            K.swing = null;
            let c = this.jointWorld(K.hip),
                r = {
                    x: c.x + y.x * .42,
                    y: .1,
                    z: c.z + y.z * .42
                },
                G = MD(c, r, y);
            this.steer(K.hip, G.q, A, .6, 6, .08, 300 * e, 0), this.steer(K.knee, Ag(G.q, fI(1, 0, 0, G.k)), A, .6, 6, .08, 200 * e, 0), this.steer(K.ankle, fI(0, 1, 0, C.yaw), A, .5, 6, .08, 80, 0)
        }
        for (let K of this.arms) this.stepArm(K, A, {
            fallen: !1,
            gAll: e,
            flail: 0,
            d: I,
            t: g,
            qT: this.parts.chest.rb.rotation()
        });
        let w = C.chair.rb.rotation(),
            M = 1 - 2 * (w.x * w.x + w.z * w.z),
            n = C.chair.rb.translation();
        M < .6 || Math.hypot(n.x - C.chair0.x, n.z - C.chair0.z) > .3 ? (this.standUp(), this.fallCause = "chaise renvers\xE9e", this.setState(II.FALLEN)) : this.input.standUp && this.standUp(), this.debug = {
            tilt: 0,
            h: .6,
            speed: 0,
            ctrl: 0
        }, this.ctrl = 0
    }
    stepDrag(A, {
        fallen: I,
        qT: g
    }, C) {
        let B = this.drag;
        B.t += A;
        let E = C ? {
            x: 0,
            y: -.25,
            z: .62
        } : {
            x: 0,
            y: -.3,
            z: .5
        };
        B.anchor = LI(B.anchor, vA(zI(E, B.anchor), Math.min(1, A * 3))), B.joint.setAnchor1(B.anchor);
        let i = B.obj,
            o = LI(i.rb.translation(), aI(i.rb.rotation(), B.gL));
        for (let D of this.arms) {
            let s = this.jointWorld(D.shoulder),
                t = LI(o, aI(this.parts.chest.rb.rotation(), {
                    x: D.s * .22,
                    y: 0,
                    z: 0
                })),
                e = aI(AC(g), zI(t, s)),
                a = lC(e);
            D.phase = "carry", this.armPose(D, jI(e), AI((.72 - a) * 4, C ? .05 : .2, 1.8), g, A, I ? .3 : 3)
        }
    }
    steerArm(A, I, g, C, B, E, i, o) {
        let D = A.s,
            s = aI(B, I),
            t = aI(B, {
                x: 0,
                y: 0,
                z: 1
            }),
            e = aI(B, {
                x: -D,
                y: 0,
                z: 0
            }),
            a = vA(s, -1),
            S = NC(gQ, s);
        lC(S) < .001 && (S = t), S = jI(S), SQ(S, LI(t, e)) < 0 && (S = vA(S, -1)), S = jI(zI(S, vA(a, SQ(S, a))));
        let y = sn(NC(a, S), a, S);
        this.steer(A.shoulder, y, E, 1, C, .03, F.armMaxTorque * i, o), this.steer(A.elbow, Ag(y, fI(1, 0, 0, -g)), E, 1, C * 1.3, .03, F.armMaxTorque * .6 * i, o)
    }
    stepArm(A, I, {
        fallen: g,
        gAll: C,
        flail: B,
        d: E,
        t: i,
        qT: o
    }) {
        let D = A.s,
            s = !!(this._press && this._press[A.side]),
            t = this.state === II.STAND || this.state === II.AIR;
        A.t += I;
        let e = this.autoDrink === A;
        if (this.input.drink || e ? A.drinkHeld = 0 : A.drinkHeld = (A.drinkHeld || 0) + I, A.hold && A.hold.obj.full && A.drinkHeld < .15 && this.state !== II.FALLEN && this.state !== II.GETUP && (A.phase === "idle" || A.phase === "drink") && (this.input.drink || e || A.phase === "drink") ? (A.phase !== "drink" && (A.phase = "drink", A.t = 0), A.t > F.drinkTime && (this.drinkDone = A, A.phase = "idle", A.t = 0, e && (this.autoDrink = null))) : (A.phase === "drink" && (A.phase = "idle", A.t = 0), e && (this.autoDrink = null)), A.phase === "drink") {
            let k = Ng(Math.min(1, A.t / .5)),
                J = jI(LI(vA({
                    x: D * .3,
                    y: -.6,
                    z: .8
                }, 1 - k), vA({
                    x: D * .25,
                    y: -.15,
                    z: .9
                }, k)));
            this.armPose(A, J, IQ(1.2, 2.3, k), o, I, 2.5);
            return
        }
        if (A.phase === "idle" && s && t && A.t > .1 && (A.phase = "charge", A.t = 0, A.c = 0), A.phase === "charge") {
            if (!t) A.phase = "idle", A.t = 0;
            else if (s) {
                let k = Math.min(I / F.slapChargeTime, 1 - A.c, this.energy / F.slapCost);
                k > 0 && (A.c += k, this.energy -= k * F.slapCost)
            } else if (A.phase = "strike", A.t = 0, A.hit = !1, A.T = (A.hold ? F.slapTime : F.punchTime) * (1 - .35 * A.c), this.strikeCount = (this.strikeCount || 0) + 1, !A.hold) {
                let k = AI((this.legs[0].loadS + this.legs[1].loadS) / (this.mass * F.gravity) - .2, 0, 1),
                    J = this.foe && this.foe.dist < F.punchAssistDist ? AI((this.foe.dist - .7) / .45, .2, 1.6) : .5,
                    l = F.punchStepKick * J * k,
                    d = Math.sin(this.heading),
                    u = Math.cos(this.heading);
                for (let b of ["trunk", "chest"]) {
                    let q = this.parts[b];
                    q.rb.applyImpulse({
                        x: d * l * q.mass,
                        y: 0,
                        z: u * l * q.mass
                    }, !0)
                }
            }
        }
        if (A.phase === "strike" && (A.hit || A.t > A.T + F.slapFollow) && (A.phase = "recover", A.t = 0), A.phase === "recover" && A.t > .35 && (A.phase = "idle", A.t = 0), g && A.phase !== "idle" && (A.phase = "idle", A.t = 0), (A.phase === "idle" || A.phase === "recover") && A.hold && !g) {
            let k = Math.min(1, A.hold.obj.mass / F.grabMaxMass);
            this.armPose(A, jI({
                x: D * .25,
                y: -.55 - .4 * k,
                z: .8 - .3 * k
            }), 1.2 - .5 * k, o, I, 2.5 + 2 * k);
            return
        }
        let S = this.input.emote;
        if (S && (A.phase === "idle" || A.phase === "recover") && !A.hold && this.state !== II.FALLEN) {
            let k = i * 6 + (D > 0 ? 0 : 1.7) + this.index,
                J, l;
            if (S === "cheer") {
                let d = .5 + .5 * Math.sin(k * 1.3);
                J = {
                    x: D * .35,
                    y: .75 + .2 * d,
                    z: .25
                }, l = .4 + .8 * d, D < 0 && this.index % 2 && (J = {
                    x: D * .4,
                    y: -.8,
                    z: .2
                }, l = .3)
            } else if (S === "cover") J = {
                x: D * .15,
                y: .45,
                z: .85
            }, l = 2.3;
            else if (S === "drink")
                if (D > 0) {
                    let d = .5 + .5 * Math.sin(i * .9 + this.index);
                    J = {
                        x: D * .2,
                        y: -.4 + .35 * d,
                        z: .9
                    }, l = 1.4 + .8 * d
                } else J = {
                    x: D * .3,
                    y: -.6,
                    z: .6
                }, l = 1.2;
            else if (S === "chat") {
                let d = Math.sin(i * 2.2 + this.index * 2 + (D > 0 ? 0 : 1));
                J = {
                    x: D * (.35 + .15 * d),
                    y: -.45 + .2 * d,
                    z: .75
                }, l = 1.2 + .4 * d
            } else S === "point" ? D < 0 ? (J = {
                x: -.05,
                y: .15,
                z: 1
            }, l = .05) : (J = {
                x: D * .3,
                y: -.9,
                z: .1
            }, l = .3) : (J = {
                x: D * .3,
                y: -.9,
                z: .15
            }, l = .3);
            this.armPose(A, jI(J), l, o, I, 1.2 * (this.muscle ?? 1));
            return
        }
        if ((A.phase === "idle" || A.phase === "recover" && A.t > .12) && this.state === II.STAND && this.foe && this.foe.dist < F.guardDist) {
            this.armPose(A, jI({
                x: D * .3,
                y: -.5,
                z: .8
            }), 2.1, o, I, 2.2);
            return
        }
        if (A.phase === "idle" || A.phase === "recover") {
            let k = .12 + B * (1.2 + .5 * this.n.arms(i * 4 + D * 3)) + .1 * E * this.n.arms(i + D * 10),
                J = this.gaitPh !== void 0 ? F.armSwing * (1 + 1.2 * (this.sprintK || 0)) * Math.sin(2 * Math.PI * this.gaitPh) * (D > 0 ? -1 : 1) : 0,
                l = B * .5 * this.n.arms(i * 5 + D) + (this.state === II.GETUP ? .9 : 0) + J;
            this.applyJoint(A.shoulder, this.pd(A.shoulder, Ag(fI(0, 0, 1, D * k), fI(1, 0, 0, -l)), I, C), I), this.applyJoint(A.elbow, this.pd(A.elbow, fI(1, 0, 0, -.25 - .3 * E * (.5 + .5 * this.n.arms(i * 2 + D * 5))), I, C), I);
            return
        }
        let y = A.c,
            w = !!A.hold,
            M = this.qHead(),
            n = this.jointWorld(A.shoulder),
            K = .32;
        if (this.foe && this.foe.dist < 1.9 && (K = AI((this.foe.head.y - n.y) / .6, -.45, .6)), A.phase === "charge" && this.foe && this.input.aimYaw == null) {
            let k = this.foeYaw();
            (w ? this.foe.dist < 12 : this.foe.dist < 2.2) && this.angTo(k) < (w ? 1.2 : .9) && this.turnToward(k, 3, I)
        }
        let c, r, G;
        if (w) {
            let k = jI({
                    x: D * .35,
                    y: .45 + .3 * y,
                    z: -.6 - .3 * y
                }),
                J = jI({
                    x: D * .1,
                    y: .1,
                    z: 1
                });
            if (A.phase === "charge") {
                let l = Ng(Math.min(1, A.t / .18));
                c = jI(LI(vA({
                    x: D * .35,
                    y: -1,
                    z: .15
                }, 1 - l), vA(k, l))), r = .4 + 1.3 * l, G = 9
            } else {
                let l = Ng(Math.min(1, A.t / A.T)),
                    d = jI({
                        x: D * .25,
                        y: .9,
                        z: .3
                    });
                c = l < .5 ? jI(LI(vA(k, 1 - l * 2), vA(d, l * 2))) : jI(LI(vA(d, 2 - l * 2), vA(J, l * 2 - 1))), r = IQ(1.7, .2, Math.min(1, l * 1.6)), G = F.slapSpeedMin + (F.slapSpeedMax - F.slapSpeedMin) * y
            }
        } else {
            let k = jI({
                    x: D * .3,
                    y: -.5,
                    z: .8
                }),
                J = jI(LI(vA(k, 1 - y), vA({
                    x: D * .75,
                    y: K - .25,
                    z: -.3 - .3 * y
                }, y))),
                l = jI({
                    x: -D * .12,
                    y: K,
                    z: 1
                });
            if (this.foe && this.foe.dist < F.punchAssistDist) {
                let u = aI(AC(M), zI({
                    x: this.foe.head.x,
                    y: this.foe.head.y - F.punchAimDrop,
                    z: this.foe.head.z
                }, n));
                u.z > .2 && Math.abs(Math.atan2(u.x, u.z)) < .8 && (l = jI(u))
            }
            let d = jI({
                x: D * .45 + l.x * .3,
                y: l.y,
                z: .55
            });
            if (A.phase === "charge") {
                let u = Ng(Math.min(1, A.t / .12));
                c = jI(LI(vA(k, 1 - u), vA(J, u))), r = 2.1, G = 12
            } else {
                let u = Ng(AI((A.t / A.T - F.punchArmDelay) / (1 - F.punchArmDelay), 0, 1));
                c = u < .45 ? jI(LI(vA(J, 1 - u / .45), vA(d, u / .45))) : jI(LI(vA(d, 1 - (u - .45) / .55), vA(l, (u - .45) / .55))), r = IQ(2.1, .03, Ng(Math.min(1, u * 1.2))), G = F.slapSpeedMin + (F.slapSpeedMax - F.slapSpeedMin) * y
            }
        }
        let U = A.phase === "strike";
        if (this.steerArm(A, c, r, G, M, I, U ? 1 + y : .6, U ? F.slapReact : .3), U && A.hold && A.t > A.T * .38) {
            let k = LI(A.hand.rb.translation(), aI(A.hand.rb.rotation(), {
                    x: 0,
                    y: -.21,
                    z: 0
                })),
                J = F.throwSpeed * (.55 + .45 * Math.max(y, .15)),
                l = null,
                d = this.foeYaw();
            if (this.foe && this.foe.dist < F.autoAimRange && this.angTo(d) < F.autoAimCone && (l = IR(k, this.foe.chest, this.foe.vel, J, F.gravity)), !l) {
                let u = {
                        x: Math.sin(this.heading),
                        z: Math.cos(this.heading)
                    },
                    b = .25;
                l = {
                    x: u.x * J * Math.cos(b),
                    y: J * Math.sin(b),
                    z: u.z * J * Math.cos(b)
                }
            }
            this.releaseReq = {
                arm: A,
                vel: l,
                c: Math.max(y, .15)
            }, A.hit = !0
        }
        if (U && A.t < A.T * .6) {
            let k = AI((this.legs[0].loadS + this.legs[1].loadS) / (this.mass * F.gravity) - .2, 0, 1),
                J = aI(M, jI({
                    x: -D * .3,
                    y: 0,
                    z: 1
                }));
            this.parts.trunk.rb.applyImpulse(vA({
                x: J.x,
                y: 0,
                z: J.z
            }, this.mass * F.slapLunge * y * k * I), !0), this.parts.trunk.rb.applyTorqueImpulse({
                x: 0,
                y: -D * F.punchHipTorque * (.3 + .7 * y) * k * I,
                z: 0
            }, !0)
        }
    }
    armPose(A, I, g, C, B, E) {
        let i = A.s,
            o = aI(C, I),
            D = aI(C, {
                x: 0,
                y: 0,
                z: 1
            }),
            s = aI(C, gQ),
            t = aI(C, {
                x: -i,
                y: 0,
                z: 0
            }),
            e = vA(o, -1),
            a = NC(s, o);
        lC(a) < .001 && (a = D), a = jI(a), SQ(a, LI(D, t)) < 0 && (a = vA(a, -1)), a = jI(zI(a, vA(e, SQ(a, e))));
        let S = sn(NC(e, a), e, a);
        this.applyJoint(A.shoulder, this.pd(A.shoulder, S, B, E, Lg.shoulder, !0), B), this.applyJoint(A.elbow, this.pd(A.elbow, fI(1, 0, 0, -g), B, E), B)
    }
    receiveHit(A, I, g, C, B) {
        let E = F.slapLocal;
        this.parts[A].rb.applyImpulseAtPoint(vA(I, E), g, !0), this.parts.chest.rb.applyImpulse(vA(I, (1 - E) * .6), !0), this.parts.trunk.rb.applyImpulse(vA(I, (1 - E) * .4), !0), this.hp = Math.max(0, this.hp - C), this.energy = Math.max(0, this.energy - C * F.hitEnergyLoss);
        let i = Math.hypot(I.x, I.y, I.z);
        if (this.lastImpact = {
                J: i,
                t: this.t
            }, this.seat && i >= F.imbalanceImpulse && (this.standUp(), i >= F.ragdollImpulse && (this.fallCause = "impact", this.setState(II.FALLEN))), this.stunT = .2 + B, this.hp <= 0 && !this.ko) {
            this.ko = !0, this.koCount = (this.koCount || 0) + 1, this.state !== II.FALLEN && (this.fallCause = "ko", this.setState(II.FALLEN)), this.stateTime = 0;
            return
        }
        if (i >= F.ragdollImpulse && (this.state === II.STAND || this.state === II.AIR || this.state === II.GETUP)) {
            this.fallCause = "impact", this.setState(II.FALLEN);
            return
        }
        if (i >= F.imbalanceImpulse) {
            let o = (i - F.imbalanceImpulse) / (F.ragdollImpulse - F.imbalanceImpulse);
            if (o > .5)
                for (let D of this.legs) D.buckleDur = .1 + .3 * (o - .5), D.buckle = D.buckleDur;
            this.ctrlLoss = Math.max(this.ctrlLoss || 0, .25 + .6 * o)
        } else this.ctrlLoss = Math.max(this.ctrlLoss || 0, .2)
    }
    clampTwistWorld(A, I, g) {
        let C = Ag(AC(I), A),
            B = Math.hypot(C.y, C.w) || 1,
            E = {
                x: 0,
                y: C.y / B,
                z: 0,
                w: C.w / B
            },
            i = 2 * Math.atan2(E.y, E.w);
        i = Math.atan2(Math.sin(i), Math.cos(i));
        let o = AI(i, -g, g);
        if (o === i) return A;
        let D = Ag(C, AC(E));
        return Ag(I, Ag(D, fI(0, 1, 0, o)))
    }
    limitTwist(A, I, g) {
        let C = Ag(AC(A.parent.rb.rotation()), A.child.rb.rotation()),
            B = 2 * Math.atan2(C.y, C.w);
        B = Math.atan2(Math.sin(B), Math.cos(B));
        let E = B > I ? B - I : B < -I ? B + I : 0;
        if (!E) return;
        let i = aI(A.child.rb.rotation(), gQ),
            o = SQ(zI(A.child.rb.angvel(), A.parent.rb.angvel()), i),
            D = A.isub[1] + A.mu[1],
            s = .25 * A.mu[1] / (g * g),
            t = .5 * A.mu[1] / g;
        this.applyJoint(A, vA(i, -s * E - t * o * (E * o > 0 ? 1 : .3)), g)
    }
    limitSwing(A, I, g) {
        let C = Ag(AC(A.parent.rb.rotation()), A.child.rb.rotation()),
            B = Math.hypot(C.y, C.w) || 1,
            E = {
                x: 0,
                y: C.y / B,
                z: 0,
                w: C.w / B
            },
            i = Ag(C, AC(E)),
            o = 2 * Math.acos(AI(Math.abs(i.w), 0, 1));
        if (o <= I) return;
        let D = i.w < 0 ? -1 : 1,
            s = Math.hypot(i.x, i.z) || 1,
            t = {
                x: i.x * D / s,
                y: 0,
                z: i.z * D / s
            },
            e = aI(A.parent.rb.rotation(), t),
            a = o - I,
            S = SQ(zI(A.child.rb.angvel(), A.parent.rb.angvel()), e),
            y = (A.mu[0] + A.mu[2]) * .5;
        this.applyJoint(A, vA(e, -.25 * y / (g * g) * a - .5 * y / g * S * (a * S > 0 ? 1 : .3)), g)
    }
    gaitSpeed() {
        let A = this.parts.trunk.rb.linvel();
        return Math.max(Math.hypot(A.x, A.z), Math.hypot(this.vDes.x, this.vDes.z))
    }
    gaitT() {
        return AI(F.gaitT0 - F.gaitTk * this.gaitSpeed(), F.gaitTmin, F.gaitT0)
    }
    gaitDS() {
        return AI(F.doubleSupport * (1 - this.gaitSpeed() / 2), 0, F.doubleSupport)
    }
    startSwing(A) {
        let I = A.foot.rb.translation(),
            C = Math.hypot(this.vDes.x, this.vDes.z) > .2 ? this.gaitT() : F.swingTime;
        A.anchor = null, A.swing = {
            t: 0,
            T: C * (1 + this.dk() * .2 * (this.rng() - .3)),
            start: {
                x: I.x,
                z: I.z
            },
            noise: {
                x: (this.rng() - .5) * 2 * F.stepNoise * this.dk(),
                z: (this.rng() - .5) * 2 * F.stepNoise * this.dk()
            }
        }
    }
    stepTarget(A, I, g, C, B, E, i) {
        let D = this.legs.find(J => J !== A).foot.rb.translation(),
            s = {
                x: g.x - this.vDes.x,
                z: g.z - this.vDes.z
            },
            t, e;
        if (F.useRaibert && Math.hypot(this.vDes.x, this.vDes.z) > .2) {
            let J = this.jointWorld(A.hip),
                l = A.swing.T,
                d = Math.max(0, l - A.swing.t),
                u = A.swing.gait && this.gaitF ? (1 - this.gaitSF) / this.gaitF : l;
            t = J.x + g.x * (d + u * F.raibertK) + s.x * F.raibertV + A.swing.noise.x, e = J.z + g.z * (d + u * F.raibertK) + s.z * F.raibertV + A.swing.noise.z
        } else t = I.x + g.x * C * F.stepGain + s.x * F.stepVelGain + A.swing.noise.x, e = I.z + g.z * C * F.stepGain + s.z * F.stepVelGain + A.swing.noise.z;
        let a = this.parts.trunk.rb.rotation(),
            S = aI(a, {
                x: 1,
                y: 0,
                z: 0
            }),
            y = Math.hypot(S.x, S.z) || 1,
            w = {
                x: S.x / y,
                z: S.z / y
            },
            M = (t - D.x) * w.x + (e - D.z) * w.z,
            K = Math.hypot(this.vDes.x, this.vDes.z) > .2 ? F.stanceWidth * 1.6 * A.s : A.s * -.04;
        (A.s > 0 ? M < K : M > K) && (t += (K - M) * w.x, e += (K - M) * w.z);
        let c = this.jointWorld(A.hip),
            r = t - c.x,
            G = e - c.z,
            U = Math.hypot(r, G),
            k = F.maxStep + F.maxStepRun * Math.min(1, this.gaitSpeed() / 4);
        return U > k && (t = c.x + r / U * k, e = c.z + G / U * k), {
            x: t,
            z: e
        }
    }
    stepGetup(A, {
        qT: I,
        wT: g,
        tilt: C,
        com: B,
        qH: E,
        fwd: i
    }) {
        let o = this.parts.trunk.rb,
            D = AI(this.stateTime / F.getupTime, 0, 1),
            s = this.dk(),
            t = Ng(D * 1.5) * (1 - .3 * s * Math.abs(this.n.legL(this.t * 3))),
            e = D < .5 ? 1 : 1 - Ng((D - .5) / .5),
            a = o.translation(),
            S = this.ray(a, 3),
            y = IQ(.38, .95, Ng((D - .25) / .75)),
            w = AI((this.stateTime / F.getupTime - .9) / .5, 0, 1),
            M = AI(this.mass * F.gravity * .9 * (1 - w * .85) + 2500 * (y - S) * (1 - w * .7) - 250 * o.linvel().y, 0, this.mass * F.gravity * 2) * t * (.35 + .65 * (this.muscle ?? 1)),
            n = o.linvel();
        o.applyImpulse({
            x: -n.x * this.mass * 4 * t * A,
            y: M * A,
            z: -n.z * this.mass * 4 * t * A
        }, !0);
        let K = aI(I, gQ),
            c = NC(K, gQ),
            r = OC({
                x: (900 * c.x - 90 * g.x) * t,
                y: 0,
                z: (900 * c.z - 90 * g.z) * t
            }, 600);
        o.applyTorqueImpulse(vA(r, A), !0);
        let G = IQ(F.fallenStiffness, 1, Ng(D * 2));
        for (let U of this.legs) {
            let k = this.jointWorld(U.hip),
                J = IQ(.45, .82, 1 - e),
                l = MD(k, {
                    x: k.x + U.s * .02,
                    y: k.y - J,
                    z: k.z + .05 * e
                }, i);
            this.applyJoint(U.hip, this.pd(U.hip, l.q, A, G, Lg.hip, !0), A), this.applyJoint(U.knee, this.pd(U.knee, fI(1, 0, 0, l.k), A, G), A), this.applyJoint(U.ankle, this.pd(U.ankle, E, A, G, Lg.ankle, !0), A)
        }
    }
    steer(A, I, g, C = 1, B = F.swingMaxW, E = F.swingTau, i = F.steerMaxTorque, o = F.steerReact) {
        let D = A.child.rb,
            s = A.parent.rb,
            t = ye(Ag(I, AC(D.rotation()))),
            e = D.angvel(),
            a = s.angvel(),
            S = D.linvel(),
            y = LI(a, OC(vA(t, 1 / E), B)),
            w = Math.min(1, F.swingBlend * C * g * 240),
            M = (A.isub[0] + A.isub[2]) * .5,
            n = OC({
                x: (y.x - e.x) * w,
                y: (y.y - e.y) * w,
                z: (y.z - e.z) * w
            }, i * g / M),
            K = LI(e, n);
        D.setAngvel(K, !0);
        let c = this.jointWorld(A),
            r = s.translation(),
            G = s.linvel(),
            U = LI(G, NC(a, zI(c, r))),
            k = LI(U, NC(K, zI(D.translation(), c)));
        if (D.setLinvel(k, !0), o > 0) {
            let J = A.child.mass,
                l = zI(k, S);
            A.type === "hip" || A.type === "knee" || A.type === "ankle" ? s.applyImpulse({
                x: -l.x * J * o,
                y: 0,
                z: -l.z * J * o
            }, !0) : (s.applyImpulseAtPoint(vA(l, -J * o), c, !0), s.applyTorqueImpulse(vA(n, -M * o * .5), !0))
        }
    }
    push(A, I, g = "trunk") {
        let C = this.parts[g].rb;
        I ? C.applyImpulseAtPoint(A, I, !0) : C.applyImpulse(A, !0);
        let B = Math.hypot(A.x, A.z),
            E = Math.min(1, B / (this.mass * 2.5));
        if (this.ctrlLoss = Math.max(this.ctrlLoss || 0, F.hitCtrlLoss * E), E > .6)
            for (let i of this.legs) i.buckleDur = .2 + .4 * E, i.buckle = i.buckleDur
    }
};

function IR(Q, A, I, g, C) {
    let B = {
        ...A
    };
    for (let E = 0; E < 3; E++) {
        let i = B.x - Q.x,
            o = B.z - Q.z,
            D = B.y - Q.y,
            s = Math.hypot(i, o),
            t = g * g,
            e = t * t - C * (C * s * s + 2 * D * t),
            a = e >= 0 ? Math.atan2(t - Math.sqrt(e), C * s) : Math.PI / 4,
            S = s / Math.max(.1, g * Math.cos(a));
        if (E === 2 || !I) return {
            x: i / (s || 1) * g * Math.cos(a),
            y: g * Math.sin(a),
            z: o / (s || 1) * g * Math.cos(a)
        };
        B = {
            x: A.x + I.x * S,
            y: A.y,
            z: A.z + I.z * S
        }
    }
}
var eC = {
        half: 7.5,
        wallH: 2.6,
        wallT: .2
    },
    NB = {
        h: 2.6,
        z0: 4.9,
        sx0: -7.5,
        sx1: -6.3,
        sz0: -1,
        sz1: 4.9
    },
    lB = Q => Q.y > NB.h * .7 + .6 ? 1 : 0,
    JB = Q => Q.x < NB.sx1 + .15 && Q.z > NB.sz0 - .2 && Q.z < NB.sz1 + .1,
    zS = class {
        constructor(A) {
            this.R = A, this.world = new A.World({
                x: 0,
                y: -F.gravity,
                z: 0
            }), this.world.timestep = 1 / F.physicsHz, this.world.numSolverIterations = F.solverIterations, this.statics = [], this.props = [], this.humans = [], this.time = 0, this.events = [], this.buildRoom()
        }
        addStatic(A, I, g, C, B, E, i = "wall") {
            let o = this.R,
                D = this.world.createRigidBody(o.RigidBodyDesc.fixed().setTranslation(C, B, E)),
                s = this.world.createCollider(o.ColliderDesc.cuboid(A, I, g).setFriction(.9).setCollisionGroups(bC($g.STATIC, 65535)), D);
            this.statics.push({
                rb: D,
                collider: s,
                size: [A, I, g],
                kind: i
            })
        }
        addBody({
            pos: A,
            rotY: I = 0,
            mass: g = 5,
            fixed: C = !1,
            cols: B,
            friction: E = .6,
            restitution: i = .1,
            kind: o = "objet",
            drag: D = !1,
            damping: s = .1,
            rotZ: t = 0,
            q: e = null
        }) {
            let a = this.R,
                S = {
                    x: 0,
                    y: Math.sin(I / 2),
                    z: 0,
                    w: Math.cos(I / 2)
                };
            t && (S = Ag(S, {
                x: 0,
                y: 0,
                z: Math.sin(t / 2),
                w: Math.cos(t / 2)
            })), e && (S = e);
            let y = B;
            B = B.filter(c => !c.vis);
            let w = this.world.createRigidBody((C ? a.RigidBodyDesc.fixed() : a.RigidBodyDesc.dynamic().setLinearDamping(s).setAngularDamping(.3).setCcdEnabled(g < 2)).setTranslation(A.x, A.y, A.z).setRotation(S)),
                M = B.reduce((c, r) => c + (r.shape === "box" ? 8 * r.size[0] * r.size[1] * r.size[2] : r.shape === "cyl" ? 2 * Math.PI * r.size[1] ** 2 * r.size[0] : 4.19 * r.size[0] ** 3), 0),
                n = B.map(c => {
                    let r = c.shape === "box" ? a.ColliderDesc.cuboid(...c.size) : c.shape === "cyl" ? a.ColliderDesc.cylinder(c.size[0], c.size[1]) : a.ColliderDesc.ball(c.size[0]);
                    if (c.off && (r = r.setTranslation(...c.off)), c.rotY && (r = r.setRotation({
                            x: 0,
                            y: Math.sin(c.rotY / 2),
                            z: 0,
                            w: Math.cos(c.rotY / 2)
                        })), !C) {
                        let G = c.shape === "box" ? 8 * c.size[0] * c.size[1] * c.size[2] : c.shape === "cyl" ? 2 * Math.PI * c.size[1] ** 2 * c.size[0] : 4.19 * c.size[0] ** 3;
                        r.setMass(g * G / M)
                    }
                    return r.setFriction(E).setRestitution(i).setCollisionGroups(bC($g.STATIC, 65535)), this.world.createCollider(r, w)
                }),
                K = {
                    rb: w,
                    colliders: n,
                    collider: n[0],
                    cols: y,
                    fixed: C,
                    home: {
                        ...A
                    },
                    homeQ: S,
                    mass: g,
                    kind: o,
                    drag: D,
                    full: o === "bouteille" || o === "verre"
                };
            return (C ? this.statics : this.props).push(K), K
        }
        buildRoom() {
            let {
                half: A,
                wallH: I,
                wallT: g
            } = eC;
            this.addStatic(A + 2, 1, A + 2, 0, -1, 0, "floor");
            let C = .5;
            this.addStatic(A + 1, I, C, 0, I, A + C, "wall"), this.addStatic(A + 1, I, C, 0, I, -A - C, "wall"), this.addStatic(C, I, A + 1, A + C, I, 0, "wall"), this.addStatic(C, I, A + 1, -A - C, I, 0, "wall"), this.buildBar(), this.buildUpper()
        }
        buildBar() {
            let A = (J, l, d, u, b, q, W, v = {}) => ({
                    shape: "box",
                    size: [u, b, q],
                    off: [J, l, d],
                    color: W,
                    ...v
                }),
                I = (J, l, d, u, b, q) => ({
                    shape: "cyl",
                    size: [u, b],
                    off: [J, l, d],
                    color: q
                }),
                o = eC.half;
            this.addBody({
                fixed: !0,
                pos: {
                    x: -1,
                    y: 0,
                    z: o - 1.6
                },
                cols: [A(0, .5, 0, 3.6, .5, .32, 4072980), A(0, 1.04, -.05, 3.75, .04, .45, 10119740), A(0, .08, -.36, 3.6, .08, .05, 9079434)]
            }), this.addBody({
                fixed: !0,
                pos: {
                    x: 2.9,
                    y: 0,
                    z: o - 2.6
                },
                cols: [A(0, .5, 0, .32, .5, .75, 4072980), A(0, 1.04, 0, .45, .04, .85, 10119740)]
            });
            for (let J of [1.15, 1.55, 1.95]) this.addBody({
                fixed: !0,
                pos: {
                    x: -1,
                    y: J,
                    z: o - .2
                },
                cols: [A(0, 0, 0, 3.4, .025, .14, 7029286)]
            });
            let D = [3042094, 7031326, 9079338, 2771578, 8006186, 14540253],
                s = 0,
                t = (J, l, d) => this.addBody({
                    kind: "bouteille",
                    pos: {
                        x: J,
                        y: l,
                        z: d
                    },
                    mass: .6,
                    restitution: .2,
                    cols: [I(0, .11, 0, .11, .04, D[s++ % 6]), I(0, .27, 0, .05, .015, D[(s + 2) % 6])]
                }),
                e = (J, l, d) => this.addBody({
                    kind: "verre",
                    pos: {
                        x: J,
                        y: l,
                        z: d
                    },
                    mass: .25,
                    restitution: .15,
                    cols: [I(0, .06, 0, .06, .04, 13164776)]
                });
            for (let J of [1.175, 1.575, 1.975])
                for (let l = 0; l < 9; l++) t(-4.1 + l * .75 + J * 7 % .3, J, o - .2);
            for (let J = 0; J < 5; J++) e(-3.6 + J * 1.3, 1.08, o - 1.6);
            for (let J = 0; J < 3; J++) t(-3 + J * 2.1, 1.08, o - 1.55);
            for (let J = 0; J < 6; J++) this.addBody({
                kind: "tabouret",
                pos: {
                    x: -4 + J * 1.2,
                    y: 0,
                    z: o - 2.35
                },
                mass: 7,
                cols: [I(0, .72, 0, .04, .2, 9052192), I(0, .36, 0, .33, .035, 9079434), I(0, .02, 0, .02, .18, 9079434)]
            });
            let a = [
                [-4.5, -1.5],
                [-1.8, -4.3],
                [2.2, -4.5],
                [4.8, -1.2],
                [4.6, 2.2]
            ];
            a.forEach(([J, l], d) => {
                this.addBody({
                    kind: "table",
                    drag: !0,
                    pos: {
                        x: J,
                        y: 0,
                        z: l
                    },
                    mass: 38,
                    cols: [I(0, .74, 0, .025, .45, 10119740), I(0, .37, 0, .35, .05, 4072980), I(0, .02, 0, .02, .28, 4072980)]
                });
                for (let u = 0; u < 3; u++) {
                    let b = d * 1.3 + u * 2.1,
                        q = J + Math.cos(b) * .8,
                        W = l + Math.sin(b) * .8,
                        v = this.addBody({
                            kind: "chaise",
                            pos: {
                                x: q,
                                y: 0,
                                z: W
                            },
                            rotY: Math.atan2(J - q, l - W),
                            mass: 6,
                            cols: [A(0, .45, 0, .2, .025, .2, 7029286), A(0, .75, -.18, .2, .28, .02, 7029286), A(.17, .22, .17, .02, .22, .02, 4072980), A(-.17, .22, .17, .02, .22, .02, 4072980), A(.17, .22, -.17, .02, .22, .02, 4072980), A(-.17, .22, -.17, .02, .22, .02, 4072980)]
                        });
                    v.seatTop = {
                        x: 0,
                        y: .5,
                        z: -.02
                    }, v.seatYaw = Math.atan2(J - q, l - W), v.table = d
                }
                d % 2 === 0 && t(J + .1, .77, l), e(J - .15, .77, l + .1), e(J + .12, .77, l - .18)
            });
            for (let [J, l] of [
                    [-6.6, 5.6],
                    [-6.7, 6.6],
                    [-5.8, 6.3]
                ]) this.addBody({
                kind: "tonneau",
                drag: !0,
                pos: {
                    x: J,
                    y: 0,
                    z: l
                },
                mass: 30,
                cols: [I(0, .45, 0, .45, .33, 7029286), I(0, .75, 0, .03, .34, 9079434), I(0, .15, 0, .03, .34, 9079434)]
            });
            for (let [J, l, d] of [
                    [6.5, .25, 6.4],
                    [6.5, .25, 5.8],
                    [6.5, .75, 6.1],
                    [3.4, .25, -6.9]
                ]) this.addBody({
                kind: "caisse",
                pos: {
                    x: J,
                    y: l,
                    z: d
                },
                mass: 8,
                cols: [A(0, 0, 0, .28, .24, .28, 10516544)]
            });
            this.addBody({
                fixed: !0,
                pos: {
                    x: 7.05,
                    y: 0,
                    z: -4.2
                },
                cols: [A(0, .95, 0, .3, .95, .55, 4860950), A(-.31, 1.3, 0, .01, .45, .45, 2759180), A(-.32, .5, 0, .01, .02, .5, 10123836)]
            }), this.addBody({
                kind: "poubelle",
                pos: {
                    x: 6.7,
                    y: 0,
                    z: -5.5
                },
                mass: 4,
                cols: [I(0, .25, 0, .25, .2, 5592405)]
            }), this.addBody({
                kind: "plante",
                pos: {
                    x: 6.7,
                    y: 0,
                    z: -6.6
                },
                mass: 10,
                cols: [I(0, .2, 0, .2, .22, 9062954), {
                    shape: "ball",
                    size: [.4],
                    off: [0, .75, 0],
                    color: 3111482
                }]
            });
            let S = -7.5,
                y = -3.4,
                w = -7.5,
                M = -5.2,
                n = .4,
                K = (S + y) / 2,
                c = (w + M) / 2;
            this.addBody({
                fixed: !0,
                pos: {
                    x: K,
                    y: 0,
                    z: c
                },
                cols: [A(0, n / 2, 0, (y - S) / 2, n / 2, (M - w) / 2, 4860440), A(0, n + .005, 0, (y - S) / 2 - .05, .005, (M - w) / 2 - .05, 8002074)]
            }), this.addBody({
                fixed: !0,
                pos: {
                    x: y - .9,
                    y: 0,
                    z: M + .22
                },
                cols: [A(0, .1, 0, .5, .1, .22, 5911584)]
            }), this.addBody({
                fixed: !0,
                pos: {
                    x: y + .22,
                    y: 0,
                    z: M - .9
                },
                cols: [A(0, .1, 0, .22, .1, .5, 5911584)]
            }), this.addBody({
                kind: "piano",
                drag: !0,
                pos: {
                    x: -5.7,
                    y: n,
                    z: -7.05
                },
                mass: 180,
                friction: .07,
                damping: .05,
                cols: [A(0, .62, 0, .75, .56, .28, 1710618), A(0, .78, .36, .72, .03, .1, 15921906), A(0, .75, .37, .72, .012, .1, 1118481), A(-.66, .36, .3, .06, .32, .08, 1710618), A(.66, .36, .3, .06, .32, .08, 1710618), A(0, .04, 0, .75, .04, .28, 3355443)]
            }), this.addBody({
                kind: "banc de piano",
                pos: {
                    x: -5.7,
                    y: n,
                    z: -6.3
                },
                mass: 9,
                cols: [A(0, .45, 0, .35, .05, .17, 2759184), A(-.3, .2, 0, .03, .2, .14, 2759184), A(.3, .2, 0, .03, .2, .14, 2759184)]
            }), this.addBody({
                kind: "pied de micro",
                pos: {
                    x: -4.3,
                    y: n,
                    z: -5.9
                },
                mass: 1.8,
                cols: [I(0, .02, 0, .02, .18, 9079434), I(0, .75, 0, .73, .012, 9079434), {
                    shape: "ball",
                    size: [.045],
                    off: [0, 1.5, 0],
                    color: 2236962
                }]
            }), this.addBody({
                kind: "enceinte",
                pos: {
                    x: -3.95,
                    y: n,
                    z: -7.1
                },
                mass: 11,
                cols: [A(0, .45, 0, .25, .45, .22, 2105376), I(0, .6, .225, .006, .13, 5592405)]
            });
            for (let [J, l] of [
                    [-3.2, 3.5],
                    [1.7, 3.3]
                ]) this.addBody({
                kind: "mange-debout",
                drag: !0,
                pos: {
                    x: J,
                    y: 0,
                    z: l
                },
                mass: 26,
                cols: [I(0, 1.06, 0, .025, .32, 10119740), I(0, .53, 0, .52, .04, 9079434), I(0, .02, 0, .02, .24, 9079434)]
            }), t(J + .05, 1.09, l), e(J - .12, 1.09, l + .08), this.addBody({
                kind: "cendrier",
                pos: {
                    x: J + .12,
                    y: 1.09,
                    z: l - .12
                },
                mass: .5,
                cols: [I(0, .02, 0, .02, .06, 7829367)]
            });
            this.addBody({
                kind: "banquette",
                drag: !0,
                pos: {
                    x: -6.95,
                    y: 0,
                    z: -4
                },
                mass: 34,
                cols: [A(0, .22, 0, .27, .22, .95, 5906207), A(-.22, .6, 0, .05, .2, .95, 5906207)]
            });
            for (let [J, l] of [
                    [-5.6, 4.2],
                    [-4.9, 4.5]
                ]) this.addBody({
                kind: "f\xFBt",
                drag: !0,
                pos: {
                    x: J,
                    y: .25,
                    z: l
                },
                rotZ: Math.PI / 2,
                rotY: .3,
                mass: 16,
                friction: .5,
                damping: .02,
                cols: [I(0, 0, 0, .3, .25, 10132122), I(0, .27, 0, .03, .26, 6710886), I(0, -.27, 0, .03, .26, 6710886)]
            });
            this.addBody({
                kind: "portemanteau",
                pos: {
                    x: 6.95,
                    y: 0,
                    z: 3.4
                },
                mass: 6,
                cols: [I(0, .03, 0, .03, .22, 4072980), I(0, .9, 0, .88, .025, 4072980), A(0, 1.72, 0, .18, .015, .015, 4072980), A(0, 1.72, 0, .015, .015, .18, 4072980)]
            }), this.addBody({
                kind: "ardoise",
                pos: {
                    x: 5.2,
                    y: 0,
                    z: -6.9
                },
                mass: 4.5,
                cols: [A(0, .5, .12, .3, .45, .015, 1976862), A(0, .5, -.12, .3, .45, .015, 1976862)]
            }), this.addBody({
                kind: "seau \xE0 glace",
                pos: {
                    x: .8,
                    y: 1.08,
                    z: o - 1.5
                },
                mass: 1.5,
                cols: [I(0, .1, 0, .1, .11, 12568527)]
            });
            for (let J = 0; J < 2; J++) this.addBody({
                kind: "tabouret",
                pos: {
                    x: -3.2 + J * .55,
                    y: 0,
                    z: 2.8 + J * .1
                },
                mass: 7,
                cols: [I(0, .72, 0, .04, .2, 9052192), I(0, .36, 0, .33, .035, 9079434), I(0, .02, 0, .02, .18, 9079434)]
            });
            for (let [J, l] of [
                    [-4.5, -1.5],
                    [2.2, -4.5],
                    [4.6, 2.2]
                ]) this.addBody({
                kind: "cendrier",
                pos: {
                    x: J - .2,
                    y: .77,
                    z: l - .1
                },
                mass: .5,
                cols: [I(0, .02, 0, .02, .06, 7829367)]
            });
            this.stage = {
                x0: S,
                x1: y,
                z0: w,
                z1: M,
                h: n
            };
            let r = this.R;
            this.ropes = [];
            let G = o - .08,
                U = -1;
            for (let J of [-1, 1]) {
                let l = U + J * .62,
                    d = this.world.createRigidBody(r.RigidBodyDesc.fixed().setTranslation(G, 1.05, l)),
                    u = this.addBody({
                        kind: "porte battante",
                        pos: {
                            x: G - .03,
                            y: 1.05,
                            z: l - J * .3
                        },
                        mass: 5,
                        cols: [A(0, 0, 0, .025, .42, .29, 8014370), A(0, .3, 0, .03, .04, .3, 5911574), A(0, -.3, 0, .03, .04, .3, 5911574)]
                    });
                u.noGrab = !0;
                let b = r.JointData.revolute({
                        x: 0,
                        y: 0,
                        z: 0
                    }, {
                        x: .03,
                        y: 0,
                        z: J * .3
                    }, {
                        x: 0,
                        y: 1,
                        z: 0
                    }),
                    q = this.world.createImpulseJoint(b, d, u.rb, !0);
                q.configureMotorPosition(0, 60, 6), q.setLimits(-1.6, 1.6)
            }
            for (let [J, l] of [
                    [.2, .2],
                    [-2.6, -2.8],
                    [2.8, -2.4]
                ]) {
                let d = {
                        x: J,
                        y: 5.15,
                        z: l
                    },
                    u = 2.05,
                    b = this.world.createRigidBody(r.RigidBodyDesc.fixed().setTranslation(d.x, d.y, d.z)),
                    q = [];
                for (let iA = 0; iA < 4; iA++) {
                    let _ = iA * Math.PI / 4;
                    q.push({
                        shape: "box",
                        size: [.55, .02, .02],
                        off: [0, 0, 0],
                        color: 4072980,
                        rotY: _
                    })
                }
                let W = [];
                for (let iA = 0; iA < 12; iA++) {
                    let _ = iA * Math.PI / 6;
                    W.push(A(Math.cos(_) * .55, 0, Math.sin(_) * .55, .03, .03, .16, 4072980, {
                        rotY: -_
                    }))
                }
                let v = [];
                for (let iA = 0; iA < 6; iA++) {
                    let _ = iA * Math.PI / 3 + .26;
                    v.push(I(Math.cos(_) * .55, .09, Math.sin(_) * .55, .06, .025, 16773320))
                }
                let j = this.addBody({
                    kind: "lustre",
                    pos: {
                        x: J,
                        y: d.y - u,
                        z: l
                    },
                    mass: 14,
                    damping: .05,
                    cols: [I(0, 0, 0, .05, .09, 2759180), ...q, ...W, ...v]
                });
                j.noGrab = !0, j.lamp = !0, this.world.createImpulseJoint(r.JointData.spherical({
                    x: 0,
                    y: 0,
                    z: 0
                }, {
                    x: 0,
                    y: u,
                    z: 0
                }), b, j.rb, !0), this.ropes.push({
                    top: d,
                    obj: j,
                    local: {
                        x: 0,
                        y: .05,
                        z: 0
                    }
                })
            }
            for (let [J, l] of [
                    [-3.9, 4.9],
                    [-.6, 4.9],
                    [2.4, 4.9],
                    [6.6, 1.2]
                ]) this.addBody({
                kind: "crachoir",
                pos: {
                    x: J,
                    y: 0,
                    z: l
                },
                mass: 1.4,
                cols: [I(0, .08, 0, .08, .13, 11569706), I(0, .18, 0, .02, .09, 13146672)]
            });
            let k = a[1];
            for (let J = 0; J < 6; J++) this.addBody({
                kind: "cartes",
                pos: {
                    x: k[0] - .25 + J * .1,
                    y: .775,
                    z: k[1] + .12 * Math.sin(J)
                },
                rotY: J * .7,
                mass: .05,
                cols: [A(0, .002, 0, .045, .002, .065, J % 2 ? 16052454 : 15262416)]
            });
            for (let J = 0; J < 3; J++) this.addBody({
                kind: "jetons",
                pos: {
                    x: k[0] + .2,
                    y: .775,
                    z: k[1] - .2 + J * .08
                },
                mass: .2,
                cols: [I(0, .03, 0, .03, .025, [12591136, 2117824, 2138176][J])]
            });
            this.addBody({
                kind: "chapeau",
                pos: {
                    x: 6.95,
                    y: 1.76,
                    z: 3.4
                },
                mass: .3,
                cols: [I(0, 0, 0, .008, .2, 6965802), I(0, .06, 0, .06, .11, 6965802)]
            }), this.decor = [{
                shape: "cyl",
                size: [.02, .25],
                pos: [2.3, 1.6, -7.47],
                rot: [Math.PI / 2, 0, 0],
                color: 2236962
            }, {
                shape: "cyl",
                size: [.021, .16],
                pos: [2.3, 1.6, -7.46],
                rot: [Math.PI / 2, 0, 0],
                color: 12263970
            }, {
                kind: "rug",
                size: [3.6, 2.4],
                pos: [.2, .006, .4]
            }, ...a.map(([J, l]) => ({
                shape: "cyl",
                size: [.07, .07],
                pos: [J, 3.05, l],
                color: 16769696,
                light: !0
            })), ...[-3.5, -1, 1.5].map(J => ({
                shape: "cyl",
                size: [.07, .07],
                pos: [J, 2.3, o - 1.6],
                color: 16769696,
                light: !0
            })), {
                shape: "cyl",
                size: [.1, .2],
                pos: [-5.4, 2.4, -6.3],
                color: 16765056,
                light: !0
            }, {
                kind: "sign",
                text: "SALOON",
                sub: "\u2014 Whiskey \xB7 Poker \xB7 Piano \u2014",
                size: [2.4, .6],
                pos: [o - .04, 3.25, -1],
                rot: [0, -Math.PI / 2, 0],
                bg: "#3a2010",
                fg: "#f0c860"
            }, {
                kind: "sign",
                text: "WANTED",
                sub: "DEAD OR ALIVE \xB7 $500",
                poster: !0,
                size: [.55, .75],
                pos: [-o + .03, 1.7, -1.6],
                rot: [0, Math.PI / 2, 0]
            }, {
                kind: "sign",
                text: "WANTED",
                sub: 'BILLY "LA BAFFE" \xB7 $300',
                poster: !0,
                size: [.55, .75],
                pos: [-o + .03, 1.7, -2.4],
                rot: [0, Math.PI / 2, 0]
            }, {
                kind: "sign",
                text: "WANTED",
                sub: "CALAMITY JOE \xB7 $1000",
                poster: !0,
                size: [.55, .75],
                pos: [o - .03, 1.7, 2.2],
                rot: [0, -Math.PI / 2, 0]
            }, {
                kind: "sign",
                text: "NO GUNS",
                sub: "Les bagarres, oui.",
                size: [.9, .35],
                pos: [o - .03, 2.1, -1],
                rot: [0, -Math.PI / 2, 0],
                bg: "#2a1a0c",
                fg: "#e8d8b0"
            }, {
                kind: "sign",
                text: "TONIGHT",
                sub: "Piano & Rixe",
                poster: !0,
                size: [.6, .8],
                pos: [-2.6, 1.6, -o + .03],
                rot: [0, 0, 0]
            }, {
                shape: "box",
                size: [2.6, .45, .01],
                pos: [-1, 1.9, o - .06],
                color: 10466495,
                metal: !0
            }, ...[-5, -2.5, 0, 2.5, 5].map(J => ({
                shape: "box",
                size: [.12, .12, o],
                pos: [J, 5.05, 0],
                color: 4072980
            })), {
                shape: "box",
                size: [o, .5, .02],
                pos: [0, .5, -o + .02],
                color: 4860950
            }, {
                shape: "box",
                size: [.02, .5, o],
                pos: [-o + .02, .5, 0],
                color: 4860950
            }, {
                shape: "box",
                size: [.02, .5, o],
                pos: [o - .02, .5, 0],
                color: 4860950
            }, {
                shape: "box",
                size: [.12, .1, .06],
                pos: [-5.45, 3, -o + .08],
                color: 15261900
            }, {
                shape: "box",
                size: [.45, .03, .03],
                pos: [-5.82, 3.08, -o + .08],
                rot: [0, 0, .35],
                color: 15261900
            }, {
                shape: "box",
                size: [.45, .03, .03],
                pos: [-5.08, 3.08, -o + .08],
                rot: [0, 0, -.35],
                color: 15261900
            }, {
                shape: "cyl",
                size: [.04, .6],
                pos: [o - .05, 2.2, 4.6],
                rot: [0, 0, Math.PI / 2],
                color: 5911574
            }, {
                shape: "box",
                size: [.9, .025, .04],
                pos: [-o + .06, 2.35, -3.4],
                rot: [.4, Math.PI / 2, 0],
                color: 3811866
            }, {
                shape: "box",
                size: [.9, .025, .04],
                pos: [-o + .06, 2.35, -3.4],
                rot: [-.4, Math.PI / 2, 0],
                color: 3811866
            }, {
                shape: "box",
                size: [.01, 1.25, .75],
                pos: [o - .012, 1.25, -1],
                color: 16773320,
                light: !0,
                nolight: !0
            }, {
                shape: "box",
                size: [.06, 1.3, .06],
                pos: [o - .06, 1.3, -1.78],
                color: 4860950
            }, {
                shape: "box",
                size: [.06, 1.3, .06],
                pos: [o - .06, 1.3, -.22],
                color: 4860950
            }, {
                shape: "box",
                size: [.06, .06, .84],
                pos: [o - .06, 2.6, -1],
                color: 4860950
            }, ...[
                [-o + .12, 2.2, -4.4],
                [-o + .12, 3.9, 6.2],
                [o - .12, 2, 3.8],
                [o - .12, 2.2, -5.6],
                [-.9, 2.2, -o + .12],
                [-2.2, 4.1, o - .12],
                [3.2, 4.1, o - .12]
            ].map(J => ({
                shape: "box",
                size: [.07, .11, .07],
                pos: J,
                color: 16762976,
                light: !0,
                nolight: !0
            })), {
                kind: "curtain"
            }]
        }
        buildUpper() {
            let A = this.R,
                I = NB,
                g = eC.half,
                C = (b, q, W, v, j, iA, _, QA = {}) => ({
                    shape: "box",
                    size: [v, j, iA],
                    off: [b, q, W],
                    color: _,
                    ...QA
                }),
                B = (b, q, W, v, j, iA) => ({
                    shape: "cyl",
                    size: [v, j],
                    off: [b, q, W],
                    color: iA
                }),
                E = g - I.z0;
            this.addStatic(g, .075, E / 2, 0, I.h - .075, I.z0 + E / 2, "balcony"), this.balconyPosts = [-4.6, -1, 3.5, 6.6];
            for (let b of this.balconyPosts) this.addBody({
                fixed: !0,
                kind: "poteau",
                pos: {
                    x: b,
                    y: 0,
                    z: I.z0 + .08
                },
                cols: [C(0, (I.h - .15) / 2, 0, .09, (I.h - .15) / 2, .09, 4860950), C(0, .08, 0, .13, .08, .13, 4072980), C(0, I.h - .3, 0, .13, .08, .13, 4072980)]
            });
            let i = I.sz1 - I.sz0,
                o = Math.atan2(I.h, i);
            this.stairs = {
                x0: I.sx0,
                x1: I.sx1,
                z0: I.sz0,
                z1: I.sz1,
                h: I.h,
                angle: o
            };
            let D = new Float32Array([I.sx0, 0, I.sz0, I.sx1, 0, I.sz0, I.sx0, 0, I.sz1, I.sx1, 0, I.sz1, I.sx0, I.h, I.sz1, I.sx1, I.h, I.sz1]),
                s = this.world.createRigidBody(A.RigidBodyDesc.fixed()),
                t = this.world.createCollider(A.ColliderDesc.convexHull(D).setFriction(1).setCollisionGroups(bC($g.STATIC, 65535)), s);
            this.statics.push({
                rb: s,
                collider: t,
                kind: "stairs",
                size: [0, 0, 0]
            }), this.rails = [];
            let e = (b, q) => {
                    let W = [C(0, .5, 0, b, .46, .025, 15260868, {
                        vis: !1,
                        hidden: !0
                    }), C(0, .98, 0, b + .02, .045, .06, 5911574), C(0, .1, 0, b, .035, .045, 5911574, {
                        vis: !0
                    })];
                    for (let v = 0; v < q; v++) W.push(C(-b + (v + .5) * 2 * b / q, .54, 0, .022, .4, .022, 15260868, {
                        vis: !0
                    }));
                    return W
                },
                a = 14,
                S = I.sx1,
                y = g - .05,
                w = (y - S) / a;
            for (let b = 0; b < a; b++) this.addRail({
                x: S + (b + .5) * w,
                y: I.h,
                z: I.z0 + .04
            }, {
                x: 0,
                y: 0,
                z: 0,
                w: 1
            }, e(w / 2 - .005, 4));
            let M = 4,
                n = Math.hypot(i, I.h) / M,
                K = fI(1, 0, 0, -o),
                c = Ag(K, fI(0, 1, 0, Math.PI / 2));
            for (let b = 0; b < M; b++) {
                let q = (b + .5) / M,
                    W = [C(0, .5, 0, n / 2 - .01, .46, .025, 15260868, {
                        hidden: !0
                    }), C(0, .98, 0, n / 2, .045, .06, 5911574)];
                for (let v = 0; v < 3; v++) W.push(C(-n / 2 + (v + .5) * n / 3, .52, 0, .022, .42, .022, 15260868, {
                    vis: !0,
                    rotZ: o
                }));
                this.addRail({
                    x: I.sx1 + .03,
                    y: q * I.h + .01,
                    z: I.sz0 + q * i
                }, c, W)
            }
            let r = 7029286,
                G = 4072980,
                U = 10119740,
                k = I.h,
                J = this.addBody({
                    kind: "table",
                    drag: !0,
                    pos: {
                        x: 3.9,
                        y: k,
                        z: 6.5
                    },
                    mass: 30,
                    cols: [B(0, .74, 0, .025, .4, U), B(0, .37, 0, .35, .05, G), B(0, .02, 0, .02, .26, G)]
                });
            for (let [b, q, W] of [
                    [3.1, 6.6, Math.PI / 2],
                    [4.7, 6.4, -Math.PI / 2]
                ]) this.addBody({
                kind: "chaise",
                pos: {
                    x: b,
                    y: k,
                    z: q
                },
                rotY: W,
                mass: 6,
                cols: [C(0, .45, 0, .2, .025, .2, r), C(0, .75, -.18, .2, .28, .02, r), C(.17, .22, .17, .02, .22, .02, G), C(-.17, .22, .17, .02, .22, .02, G), C(.17, .22, -.17, .02, .22, .02, G), C(-.17, .22, -.17, .02, .22, .02, G)]
            });
            this.addBody({
                kind: "bouteille",
                pos: {
                    x: 3.95,
                    y: k + .77,
                    z: 6.45
                },
                mass: .6,
                restitution: .2,
                cols: [B(0, .11, 0, .11, .04, 7031326), B(0, .27, 0, .05, .015, 3042094)]
            }), this.addBody({
                kind: "verre",
                pos: {
                    x: 3.7,
                    y: k + .77,
                    z: 6.6
                },
                mass: .25,
                restitution: .15,
                cols: [B(0, .06, 0, .06, .04, 13164776)]
            }), this.addBody({
                kind: "tonneau",
                drag: !0,
                pos: {
                    x: 6.7,
                    y: k,
                    z: 6.8
                },
                mass: 30,
                cols: [B(0, .45, 0, .45, .33, r), B(0, .75, 0, .03, .34, 9079434), B(0, .15, 0, .03, .34, 9079434)]
            }), this.addBody({
                kind: "caisse",
                pos: {
                    x: -5.4,
                    y: k + .25,
                    z: 7
                },
                mass: 8,
                cols: [C(0, 0, 0, .28, .24, .28, 10516544)]
            }), this.addBody({
                kind: "malle",
                drag: !0,
                pos: {
                    x: .6,
                    y: k,
                    z: 7.05
                },
                mass: 22,
                cols: [C(0, .25, 0, .45, .25, .26, 6961690), C(0, .52, 0, .47, .03, .28, 3809296)]
            }), this.addBody({
                kind: "chaise \xE0 bascule",
                pos: {
                    x: -2.6,
                    y: k,
                    z: 6.6
                },
                rotY: .4,
                mass: 7,
                cols: [C(0, .42, 0, .22, .03, .22, r), C(0, .8, -.2, .22, .35, .02, r), C(.2, .08, 0, .02, .06, .32, G), C(-.2, .08, 0, .02, .06, .32, G), C(.2, .25, 0, .02, .15, .02, G), C(-.2, .25, 0, .02, .15, .02, G)]
            });
            let l = 13,
                d = I.h / l,
                u = i / l;
            for (let b = 0; b < l; b++) this.decor.push({
                shape: "box",
                size: [(I.sx1 - I.sx0) / 2, d / 2 + .01, u / 2 + .01],
                pos: [(I.sx0 + I.sx1) / 2, d * (b + .5), I.sz0 + u * (b + .5)],
                color: b % 2 ? 7029286 : 7489578,
                wood: !0,
                step: !0
            });
            this.decor.push({
                kind: "wedge",
                x0: I.sx0,
                x1: I.sx1,
                z0: I.sz0,
                z1: I.sz1,
                h: I.h,
                color: 4860950
            }), this.decor.push({
                shape: "box",
                size: [g, .09, .05],
                pos: [0, I.h - .08, I.z0 - .03],
                color: 5911574
            });
            for (let b of [-3, 1, 5.2]) this.decor.push({
                kind: "door",
                pos: [b, k + 1.05, g - .04],
                size: [.9, 2.1]
            })
        }
        addRail(A, I, g) {
            let C = this.R,
                B = this.addBody({
                    kind: "rambarde",
                    pos: A,
                    q: I,
                    mass: 9,
                    friction: .7,
                    cols: g
                });
            return B.rb.setBodyType(C.RigidBodyType.Fixed, !1), B.rail = {
                acc: 0,
                dir: {
                    x: 0,
                    y: 0,
                    z: 0
                },
                max: 0
            }, B.noGrab = !0, B.isRail = !0, (this.railBodies ||= new Set).add(B.rb.handle), this.rails.push(B), B
        }
        checkRails(A) {
            let I = Math.exp(-A / F.railMemory);
            for (let g of this.rails) {
                if (!g.rail) continue;
                let C = g.rail;
                C.acc *= I, C.dir.x *= I, C.dir.z *= I;
                let B = g.rb.translation(),
                    E = 0,
                    i = null,
                    o = 0;
                for (let D of g.colliders) this.world.contactPairsWith(D, s => {
                    let t = s.parent();
                    if (!t || t.isFixed() || this.railBodies.has(t.handle)) return;
                    let e = 0;
                    if (this.world.contactPair(D, s, c => {
                            for (let r = 0; r < c.numContacts(); r++) e += c.contactImpulse(r)
                        }), e <= 0) return;
                    let a = this.colOwner?.get(s.handle),
                        S = t.linvel(),
                        y = a ? Math.max(a.debug?.speed || 0, Math.hypot(S.x, S.z)) : Math.hypot(S.x, S.y, S.z) * 1.3;
                    e *= AI(y / 2.2, .55, 1.7);
                    let w = t.translation(),
                        M = B.x - w.x,
                        n = B.z - w.z,
                        K = Math.hypot(M, n) || 1;
                    C.dir.x += M / K * e, C.dir.z += n / K * e, E += e, e > o && (o = e, i = s)
                });
                C.acc += E, C.max = Math.max(C.max, C.acc), this.railMax = Math.max(this.railMax || 0, C.acc), C.acc > F.railBreakJ && this.breakRail(g, i)
            }
        }
        breakRail(A, I) {
            let g = this.R,
                C = A.rail;
            A.rail = null, A.rb.setBodyType(g.RigidBodyType.Dynamic, !0);
            let B = Math.hypot(C.dir.x, C.dir.z) || 1,
                E = Math.min(F.railFly, C.acc * .35);
            A.rb.applyImpulse({
                x: C.dir.x / B * E,
                y: E * .15,
                z: C.dir.z / B * E
            }, !0), A.rb.setAngvel({
                x: (Math.random() - .5) * 3,
                y: (Math.random() - .5) * 2,
                z: (Math.random() - .5) * 3
            }, !0), A.noGrab = !1, A.snapped = !0;
            let i = I && this.colOwner?.get(I.handle) || null,
                o = Math.min(F.railPassThrough * C.acc, 260),
                D = C.dir.x / B,
                s = C.dir.z / B;
            if (i) {
                for (let e of i.list) e.rb.applyImpulse({
                    x: D * o * e.mass / i.mass,
                    y: 0,
                    z: s * o * e.mass / i.mass
                }, !0);
                i.ctrlLoss = Math.max(i.ctrlLoss || 0, .8)
            } else I && I.parent() && !I.parent().isFixed() && I.parent().applyImpulse({
                x: D * o * .3,
                y: 0,
                z: s * o * .3
            }, !0);
            let t = A.rb.translation();
            this.events.push({
                type: "railBreak",
                pos: {
                    x: t.x,
                    y: t.y + .7,
                    z: t.z
                },
                J: C.acc,
                who: i ? i.index : -1,
                t: this.time
            })
        }
        envNear(A) {
            let I = A.parts.trunk.rb.translation(),
                g = [];
            for (let C of this.statics)
                for (let B of C.colliders || [C.collider]) g.push(B);
            for (let C of this.props) {
                if (C.broken) continue;
                let B = C.rb.translation();
                if (Math.abs(B.x - I.x) < 1.6 && Math.abs(B.z - I.z) < 1.6)
                    for (let E of C.colliders || [C.collider]) g.push(E)
            }
            return g
        }
        addHuman(A) {
            let I = [],
                g = new _S(this.R, this.world, {
                    index: this.humans.length,
                    seed: this.humans.length + 1,
                    env: I,
                    ...A
                });
            this.colOwner ||= new Map;
            for (let C of g.list)
                for (let B of C.colliders) this.colOwner.set(B.handle, g);
            return this.humans.push(g), g
        }
        tick(A = 1 / 60) {
            this.world.gravity = {
                x: 0,
                y: -F.gravity,
                z: 0
            }, this.world.numSolverIterations = F.solverIterations;
            let I = Math.max(1, Math.round(F.physicsHz * A)),
                g = A / I;
            this.world.timestep = g;
            for (let C of this.humans) {
                let B = C.parts.trunk.rb.translation();
                (B.y < -.5 || B.y > 6 || Math.abs(B.x) > eC.half + .5 || Math.abs(B.z) > eC.half + .5) && C.respawn({
                    x: 0,
                    y: 0,
                    z: 0
                }), C.env = this.envNear(C), this.handleObjects(C)
            }
            this.updateFoes(), this.refill(A);
            for (let C = 0; C < I; C++) {
                for (let B of this.humans) B.step(g);
                for (let B of this.humans)
                    for (let E of B.arms) E.phase === "strike" && (E.vPre = E.hand.rb.linvel(), E.wPre = E.hand.rb.angvel());
                this.world.step();
                for (let B of this.humans) B.measureLoads(g);
                this.checkSlaps(), this.checkPushes(), this.holdObjects(g), this.checkProjectiles(g), this.checkRails(g), this.time += g
            }
            this.recentEvents = (this.recentEvents || []).filter(C => this.time - C.t < 1.5);
            for (let C of this.events) !C._seen && (C.type === "slap" || C.type === "push" || C.type === "shoveObj" || C.type === "break") && (C._seen = !0, this.recentEvents.push(C))
        }
        handPos(A) {
            let I = A.hand.rb,
                g = I.translation(),
                C = I.rotation(),
                B = {
                    x: 0,
                    y: -.21,
                    z: 0
                },
                E = 2 * (C.y * B.z - C.z * B.y),
                i = 2 * (C.z * B.x - C.x * B.z),
                o = 2 * (C.x * B.y - C.y * B.x);
            return {
                x: g.x + B.x + C.w * E + (C.y * o - C.z * i),
                y: g.y + B.y + C.w * i + (C.z * E - C.x * o),
                z: g.z + B.z + C.w * o + (C.x * i - C.y * E)
            }
        }
        localOf(A, I) {
            let g = A.rb.translation(),
                C = A.rb.rotation(),
                B = {
                    x: I.x - g.x,
                    y: I.y - g.y,
                    z: I.z - g.z
                },
                E = {
                    x: -C.x,
                    y: -C.y,
                    z: -C.z,
                    w: C.w
                },
                i = 2 * (E.y * B.z - E.z * B.y),
                o = 2 * (E.z * B.x - E.x * B.z),
                D = 2 * (E.x * B.y - E.y * B.x);
            return {
                x: B.x + E.w * i + (E.y * D - E.z * o),
                y: B.y + E.w * o + (E.z * i - E.x * D),
                z: B.z + E.w * D + (E.x * o - E.y * i)
            }
        }
        bbox(A) {
            if (A._bb) return A._bb;
            let I = {
                min: [9, 9, 9],
                max: [-9, -9, -9]
            };
            for (let g of A.cols) {
                let C = g.off || [0, 0, 0],
                    B = g.shape === "box" ? g.size : g.shape === "cyl" ? [g.size[1], g.size[0], g.size[1]] : [g.size[0], g.size[0], g.size[0]];
                for (let E = 0; E < 3; E++) I.min[E] = Math.min(I.min[E], C[E] - B[E]), I.max[E] = Math.max(I.max[E], C[E] + B[E])
            }
            return A._bb = I
        }
        pickObject(A, I = null) {
            let g = A.parts.trunk.rb.translation(),
                C = {
                    x: Math.sin(A.heading),
                    z: Math.cos(A.heading)
                },
                B = null,
                E = 1e9,
                i = null,
                o = 1e9;
            for (let D of this.props) {
                if (D.broken || D.heldBy || D.noGrab || D.mass > F.grabMaxMass && !D.drag || I && D !== I) continue;
                let s = D.rb.translation(),
                    t = s.x - g.x,
                    e = s.z - g.z,
                    a = Math.hypot(t, e),
                    S = (t * C.x + e * C.z) / (a || 1);
                if (D.mass < 2) {
                    if (s.y < -.2 || s.y > 1.75 || a > F.grabReachSmall) continue;
                    let y = a * (1.4 - .4 * S) + (D.full ? 0 : .25);
                    y < E && (E = y, B = D)
                } else {
                    let y = this.bbox(D),
                        w = Math.max(y.max[0], -y.min[0], y.max[2], -y.min[2]),
                        M = Math.max(0, a - w);
                    if (M > F.grabReachBig - (D.drag ? .15 : .3) || S < .2) continue;
                    let n = M - .2 * S;
                    n < o && (o = n, i = D)
                }
            }
            return B || i
        }
        pickBig(A) {
            let I = A.parts.trunk.rb.translation(),
                g = {
                    x: Math.sin(A.heading),
                    z: Math.cos(A.heading)
                },
                C = null,
                B = 1e9;
            for (let E of this.props) {
                if (E.broken || E.heldBy || E.noGrab || E.mass < 2 || E.mass > F.grabMaxMass && !E.drag) continue;
                let i = E.rb.translation(),
                    o = i.x - I.x,
                    D = i.z - I.z,
                    s = Math.hypot(o, D),
                    t = (o * g.x + D * g.z) / (s || 1),
                    e = this.bbox(E),
                    a = Math.max(e.max[0], -e.min[0], e.max[2], -e.min[2]),
                    S = Math.max(0, s - a);
                if (S > F.grabReachBig - .15 || t < .2) continue;
                let y = S - .2 * t - (E.drag ? F.dragPrefer : 0);
                y < B && (B = y, C = E)
            }
            return C
        }
        nearestGrabbable(A) {
            let I = this.pickObject(A);
            return I ? {
                o: I
            } : null
        }
        grab(A, I) {
            let g = this.R;
            for (let C of I.colliders) C.setCollisionGroups(bC($g.STATIC, 65535 & ~A.bit));
            if (I.rb.wakeUp(), I.heldBy = A, I.thrown = null, I.restoreT = 0, I.drag) {
                let C = A.parts.chest.rb,
                    B = C.rotation(),
                    E = C.translation(),
                    i = LI(E, aI(B, {
                        x: 0,
                        y: -.3,
                        z: .5
                    })),
                    o = this.bbox(I),
                    D = this.localOf(I, i),
                    s = {
                        x: AI(D.x, o.min[0], o.max[0]),
                        y: AI(D.y, o.min[1], o.max[1]),
                        z: AI(D.z, o.min[2], o.max[2])
                    },
                    t = LI(I.rb.translation(), aI(I.rb.rotation(), s)),
                    e = aI(AC(B), zI(t, E)),
                    a = this.world.createImpulseJoint(g.JointData.spherical(e, s), C, I.rb, !0);
                a.setContactsEnabled(!1), A.drag = {
                    obj: I,
                    joint: a,
                    anchor: e,
                    gL: s,
                    t: 0
                }
            } else if (I.mass < 2) {
                let C = A.arms.filter(a => !a.hold);
                if (!C.length) {
                    I.heldBy = null;
                    return
                }
                let B = I.rb.translation(),
                    E = C.reduce((a, S) => lC(zI(this.handPos(a), B)) < lC(zI(this.handPos(S), B)) ? a : S),
                    i = this.handPos(E),
                    o = this.bbox(I),
                    D = {
                        x: 0,
                        y: (o.min[1] + o.max[1]) * .5 + .02,
                        z: 0
                    },
                    s = I.homeQ || {
                        x: 0,
                        y: 0,
                        z: 0,
                        w: 1
                    };
                I.rb.setRotation(s, !0), I.rb.setTranslation(zI(i, aI(s, D)), !0), I.rb.setLinvel(E.hand.rb.linvel(), !0), I.rb.setAngvel({
                    x: 0,
                    y: 0,
                    z: 0
                }, !0);
                let t = this.localOf({
                        rb: E.hand.rb
                    }, i),
                    e = this.world.createImpulseJoint(g.JointData.spherical(t, D), E.hand.rb, I.rb, !0);
                e.setContactsEnabled(!1), E.hold = {
                    obj: I,
                    joint: e
                }
            } else {
                let C = A.parts.chest.rb,
                    B = C.rotation(),
                    E = C.translation(),
                    i = fI(0, 1, 0, A.heading),
                    o = this.bbox(I),
                    D = {
                        x: (o.min[0] + o.max[0]) / 2,
                        y: (o.min[1] + o.max[1]) / 2,
                        z: (o.min[2] + o.max[2]) / 2
                    },
                    s = {
                        x: 0,
                        y: -.24,
                        z: .5
                    },
                    t = Ag(AC(B), i);
                I.rb.setRotation(i, !0), I.rb.setTranslation(zI(LI(E, aI(B, s)), aI(i, D)), !0), I.rb.setLinvel(C.linvel(), !0), I.rb.setAngvel({
                    x: 0,
                    y: 0,
                    z: 0
                }, !0);
                let e = this.world.createImpulseJoint(g.JointData.fixed(s, t, D, {
                    x: 0,
                    y: 0,
                    z: 0,
                    w: 1
                }), C, I.rb, !0);
                e.setContactsEnabled(!1), A.carry = {
                    obj: I,
                    joint: e,
                    anchor: {
                        ...s
                    },
                    phase: "hold",
                    t: 0,
                    c: 0,
                    gx: Math.max(o.max[0], -o.min[0]) * .95,
                    gy: D.y + .05
                }
            }
            this.events.push({
                type: "grab",
                who: A.index,
                kind: I.kind,
                t: this.time
            })
        }
        release(A, I, g) {
            let C = I.hold.obj;
            this.world.removeImpulseJoint(I.hold.joint, !0), I.hold = null, this.freeObj(A, C, g)
        }
        releaseDrag(A) {
            let I = A.drag;
            if (I) {
                this.world.removeImpulseJoint(I.joint, !0), A.drag = null;
                for (let g of A.arms) g.phase = "idle", g.t = 0;
                this.freeObj(A, I.obj, null)
            }
        }
        shoveDrag(A, I) {
            let g = A.drag;
            if (!g) return;
            let C = g.obj,
                B = LI(C.rb.translation(), aI(C.rb.rotation(), g.gL)),
                E = Math.hypot(I.x, I.z) || 1,
                i = {
                    x: I.x / E,
                    z: I.z / E
                },
                o = F.shoveVmax * Math.sqrt(Math.max(0, I.amp)) * Math.max(0, I.speed),
                D = Math.min(F.shoveJmax * (.4 + .6 * Math.min(1, A.energy / 40)), C.mass * o);
            this.releaseDrag(A), C.rb.applyImpulseAtPoint({
                x: i.x * D,
                y: D * .08,
                z: i.z * D
            }, B, !0), C.thrown = {
                by: A,
                t: this.time
            }, C.owner = A, A.parts.trunk.rb.applyImpulse({
                x: -i.x * D * F.shoveRecoil,
                y: 0,
                z: -i.z * D * F.shoveRecoil
            }, !0), A.energy = Math.max(0, A.energy - D * F.shoveCost), this.events.push({
                type: "shoveObj",
                who: A.index,
                kind: C.kind,
                J: D,
                t: this.time,
                pos: {
                    ...B
                }
            })
        }
        releaseCarry(A, I) {
            let g = A.carry;
            if (g) {
                this.world.removeImpulseJoint(g.joint, !0), A.carry = null;
                for (let C of A.arms) C.phase = "idle", C.t = 0;
                this.freeObj(A, g.obj, I)
            }
        }
        freeObj(A, I, g) {
            I.heldBy = null, I.restoreT = 1.5, I.owner = A, g && (I.rb.setLinvel(g, !0), I.rb.setAngvel({
                x: (Math.random() - .5) * 4,
                y: (Math.random() - .5) * 4,
                z: (Math.random() - .5) * 4
            }, !0), I.thrown = {
                by: A,
                t: this.time
            })
        }
        handleObjects(A) {
            let I = A.input,
                g = A.arms.filter(B => B.hold),
                C = A.state === "debout" || A.state === "en l'air";
            if (I.grab && !A._grabPrev) {
                if (A._grabT = 0, A._grabDone = !1, A.carry) this.releaseCarry(A), A._grabDone = !0;
                else if (A.drag) this.releaseDrag(A), A._grabDone = !0;
                else if (g.length && !I.grabTarget && !this.pickBig(A)) this.release(A, g[g.length - 1]), A._grabDone = !0;
                else if (C) {
                    let B = this.pickObject(A, I.grabTarget || null);
                    B && (I.grabTarget || B.mass >= 2) && (B.mass < 2 ? g.length < 2 : !g.length) && (this.grab(A, B), A._grabDone = !0)
                }
            }
            if (I.grab && !A._grabDone && (A._grabT += 1 / 60, A._grabT >= F.grabLongPress && C)) {
                let B = this.pickBig(A);
                B && !g.length && this.grab(A, B), A._grabDone = !0
            }
            if (!I.grab && A._grabPrev && !A._grabDone && C)
                if (g.length) this.release(A, g[g.length - 1]);
                else {
                    let B = this.pickObject(A);
                    B && (B.mass < 2 ? g.length < 2 : !g.length) && this.grab(A, B)
                } if (A._grabPrev = I.grab, A.state === "au sol") {
                for (let B of A.arms) B.hold && this.release(A, B);
                A.carry && this.releaseCarry(A), A.drag && this.releaseDrag(A)
            }
            if (A.drag && I.shove && this.shoveDrag(A, I.shove), I.shove = null, A.drag) {
                let B = A.drag,
                    E = LI(B.obj.rb.translation(), aI(B.obj.rb.rotation(), B.gL)),
                    i = A.parts.chest.rb.translation();
                lC(zI(E, i)) > 1.5 && this.releaseDrag(A)
            }
            if (A.releaseReq) {
                let {
                    arm: B,
                    vel: E,
                    c: i,
                    carry: o
                } = A.releaseReq;
                if (A.releaseReq = null, o && A.carry) {
                    let D = A.carry.obj;
                    this.releaseCarry(A, E), A.parts.trunk.rb.applyImpulse({
                        x: -E.x * D.mass * .25,
                        y: 0,
                        z: -E.z * D.mass * .25
                    }, !0), this.events.push({
                        type: "throw",
                        who: A.index,
                        kind: D.kind,
                        power: i,
                        t: this.time
                    })
                } else if (B && B.hold) {
                    let D = B.hold.obj;
                    this.release(A, B, E), this.events.push({
                        type: "throw",
                        who: A.index,
                        kind: D.kind,
                        power: i,
                        t: this.time
                    })
                }
            }
            if (A.drinkDone) {
                let B = A.drinkDone;
                A.drinkDone = null, B.hold && B.hold.obj.full && (B.hold.obj.full = !1, A.energy = Math.min(F.energyMax, A.energy + F.drinkEnergy), A.hp = Math.min(F.hpMax, A.hp + F.drinkHeal), A.drunkExtra = (A.drunkExtra || 0) + F.drinkDrunk, A.drinks = (A.drinks || 0) + 1, this.events.push({
                    type: "drink",
                    who: A.index,
                    pos: A.parts.head.rb.translation(),
                    t: this.time
                }))
            }
        }
        holdObjects(A) {
            for (let I of this.props) {
                if (I.broken) continue;
                if (I.restoreT > 0) {
                    I.restoreT -= A;
                    let o = !0;
                    if (I.owner) {
                        let D = I.owner.parts.trunk.rb.translation(),
                            s = I.rb.translation();
                        o = Math.hypot(s.x - D.x, s.y - D.y, s.z - D.z) > 1.1
                    }
                    if (I.restoreT <= 0 || o && I.restoreT < 1.3) {
                        I.restoreT = 0;
                        for (let D of I.colliders) D.setCollisionGroups(bC($g.STATIC, 65535))
                    }
                }
                if (!I.heldBy || I.heldBy.carry?.obj === I || I.heldBy.drag?.obj === I) continue;
                let g = I.rb.rotation(),
                    C = I.rb.angvel(),
                    B = {
                        x: 2 * (g.x * g.y - g.w * g.z),
                        y: 1 - 2 * (g.x * g.x + g.z * g.z),
                        z: 2 * (g.y * g.z + g.w * g.x)
                    },
                    E = I.heldBy.arms.some(o => o.phase === "drink" && o.hold?.obj === I),
                    i = F.holdUpright * I.mass * (E ? .1 : 1);
                I.rb.applyTorqueImpulse({
                    x: (B.z * i - C.x * i * .15) * A,
                    y: -C.y * i * .1 * A,
                    z: (-B.x * i - C.z * i * .15) * A
                }, !0)
            }
        }
        checkProjectiles(A) {
            for (let I of this.props) {
                if (!I.thrown || I.broken) continue;
                let g = I.rb.linvel(),
                    C = Math.hypot(g.x, g.y, g.z),
                    B = this.time - I.thrown.t;
                if (B > 3 || C < .5 && B > .3) {
                    I.thrown = null;
                    continue
                }
                let E = I._psp ?? C;
                I._psp = C;
                for (let i of this.humans) {
                    if (i === I.thrown.by) continue;
                    let o = null;
                    for (let D of i.list) {
                        for (let s of D.colliders)
                            for (let t of I.colliders) this.world.contactPair(t, s, e => {
                                e.numContacts() > 0 && (o = D)
                            });
                        if (o) break
                    }
                    if (o && E > 2.5) {
                        let D = I.mass * E,
                            s = o.name === "head",
                            t = Math.min(I.mass >= 2 ? F.throw2Damage : 22, Math.round(D * F.throwDamage * (s ? 1.5 : 1))),
                            e = D * F.throwPush * (I.mass >= 2 ? 2 : 1),
                            a = E || 1,
                            S = I.rb.translation();
                        i.receiveHit(o.name, {
                            x: g.x / a * e,
                            y: .1 * e,
                            z: g.z / a * e
                        }, S, t, Math.min(1, D / 14)), i.lastHitBy = I.thrown.by, i.lastHitT = this.time, this.events.push({
                            type: "slap",
                            pos: {
                                x: S.x,
                                y: S.y,
                                z: S.z
                            },
                            power: Math.min(1, D / 14),
                            dmg: t,
                            head: s,
                            from: I.thrown.by.index,
                            to: i.index,
                            t: this.time,
                            projectile: I.kind,
                            dir: {
                                x: g.x / a,
                                y: g.y / a,
                                z: g.z / a
                            },
                            ko: i.ko
                        }), I.thrown = null, I.kind === "bouteille" && E > F.breakSpeed * .7 && this.breakObj(I);
                        break
                    }
                }
                I.thrown && I.kind === "bouteille" && E > F.breakSpeed && C < E * .5 && this.breakObj(I)
            }
        }
        breakObj(A) {
            if (A.broken) return;
            A.broken = !0, A.thrown = null;
            let I = A.rb.translation();
            this.events.push({
                type: "break",
                pos: {
                    x: I.x,
                    y: I.y,
                    z: I.z
                },
                color: A.cols[0].color,
                t: this.time
            }), A.rb.setEnabled(!1), A.brokenT = 0
        }
        updateFoes() {
            for (let A of this.humans) {
                let I = A.parts.trunk.rb.translation(),
                    g = null,
                    C = 1e9;
                for (let B of this.humans) {
                    if (B === A || B.state === "au sol" || B.ko) continue;
                    let E = B.parts.trunk.rb.translation(),
                        i = E.x - I.x,
                        o = E.z - I.z,
                        D = Math.hypot(i, o),
                        s = Math.atan2(i, o) - A.heading;
                    s = Math.abs(Math.atan2(Math.sin(s), Math.cos(s)));
                    let t = D * (1 + 1.5 * s);
                    t < C && (C = t, g = {
                        h: B,
                        dist: D,
                        head: B.parts.head.rb.translation(),
                        chest: B.parts.chest.rb.translation(),
                        vel: B.parts.trunk.rb.linvel()
                    })
                }
                A.foe = g
            }
        }
        refill(A) {
            for (let I of this.props) {
                if (I.kind !== "verre" && I.kind !== "bouteille") continue;
                if (I.heldBy || I.thrown) {
                    I.emptyT = 0;
                    continue
                }
                if (!I.broken && I.full) {
                    I.emptyT = 0;
                    continue
                }
                if (I.emptyT = (I.emptyT || 0) + A, I.emptyT < F.refillTime) continue;
                let g = !1;
                for (let C of this.humans) {
                    let B = C.parts.trunk.rb.translation();
                    Math.hypot(B.x - I.home.x, B.z - I.home.z) < .6 && (g = !0)
                }
                g || (I.broken && (I.broken = !1, I.rb.setEnabled(!0), this.events.push({
                    type: "refill",
                    t: this.time
                })), I.full = !0, I.emptyT = 0, I.owner = null, I.rb.setTranslation(I.home, !0), I.rb.setRotation(I.homeQ || {
                    x: 0,
                    y: 0,
                    z: 0,
                    w: 1
                }, !0), I.rb.setLinvel({
                    x: 0,
                    y: 0,
                    z: 0
                }, !0), I.rb.setAngvel({
                    x: 0,
                    y: 0,
                    z: 0
                }, !0))
            }
        }
        checkPushes() {
            for (let A of this.humans) {
                let I = A.shove;
                if (!(!I || I.phase !== "strike" || I.hit || I.t < .03))
                    for (let g of this.humans) {
                        if (g === A || I.hit) continue;
                        let C = null;
                        for (let e of A.arms)
                            for (let a of e.hand.colliders)
                                for (let S of g.list)
                                    for (let y of S.colliders) {
                                        if (C) break;
                                        this.world.contactPair(a, y, w => {
                                            w.numContacts() > 0 && (C = {
                                                part: S,
                                                p: a.translation()
                                            })
                                        })
                                    }
                        if (!C) continue;
                        let B = {
                                x: Math.sin(A.heading),
                                z: Math.cos(A.heading)
                            },
                            E = A.parts.trunk.rb.linvel(),
                            i = g.parts.trunk.rb.linvel(),
                            o = Math.max(0, (E.x - i.x) * B.x + (E.z - i.z) * B.z),
                            D = F.pushImpulse * (.3 + .7 * I.c) + A.mass * o * F.pushMomentum,
                            s = Math.min(1, D / (F.pushImpulse * 1.3)),
                            t = {
                                x: B.x * D,
                                y: D * .12,
                                z: B.z * D
                            };
                        g.receiveHit("chest", t, g.parts.chest.rb.translation(), Math.round(2 + 6 * s), s), g.state === "au sol" && g.fallCause === "impact" && (g.fallCause = "pouss\xE9"), s > .5 && g.carry && this.releaseCarry(g), I.hit = !0, g.lastHitBy = A, g.lastHitT = this.time, A.parts.trunk.rb.applyImpulse({
                            x: -B.x * D * .1,
                            y: 0,
                            z: -B.z * D * .1
                        }, !0), A.vDes = {
                            x: A.vDes.x * .3,
                            z: A.vDes.z * .3
                        }, this.events.push({
                            type: "push",
                            pos: {
                                ...C.p
                            },
                            power: s,
                            from: A.index,
                            to: g.index,
                            t: this.time,
                            dir: {
                                x: B.x,
                                y: .1,
                                z: B.z
                            }
                        })
                    }
            }
        }
        checkSlaps() {
            for (let A of this.humans)
                for (let I of A.arms) {
                    if (I.phase !== "strike" || I.hit || I.t < .02) continue;
                    let g = I.hand.colliders;
                    for (let C of this.humans)
                        if (!(C === A || I.hit))
                            for (let B of C.list) {
                                if (I.hit) break;
                                for (let E of B.colliders) {
                                    let i = null;
                                    for (let b of g) this.world.contactPair(b, E, q => {
                                        q.numContacts() > 0 && (i = b)
                                    });
                                    if (!i) continue;
                                    let o = I.hand.rb,
                                        D = i.translation(),
                                        s = o.translation(),
                                        t = I.wPre || o.angvel(),
                                        e = I.vPre || o.linvel(),
                                        a = {
                                            x: D.x - s.x,
                                            y: D.y - s.y,
                                            z: D.z - s.z
                                        },
                                        S = {
                                            x: e.x + t.y * a.z - t.z * a.y,
                                            y: e.y + t.z * a.x - t.x * a.z,
                                            z: e.z + t.x * a.y - t.y * a.x
                                        },
                                        y = B.rb.linvel(),
                                        w = {
                                            x: S.x - y.x,
                                            y: (S.y - y.y) * .3,
                                            z: S.z - y.z
                                        },
                                        M = Math.hypot(w.x, w.y, w.z) || 1,
                                        n = -I.s,
                                        K = Math.min(1, Math.max(0, (A.legs[0].loadS + A.legs[1].loadS) / (A.mass * F.gravity) - .15)),
                                        c = A.parts.trunk.rb.angvel().y * n,
                                        r = A.parts.chest.rb.angvel().y * n,
                                        G = Math.min(1, .3 * K + .35 * Math.min(1, Math.max(0, c / 3)) + .35 * Math.min(1, Math.max(0, r / 6))),
                                        U = Math.min(1, (.2 + .8 * I.c) * (.35 + .65 * G) * Math.min(1.25, M / F.punchSpeedRef)),
                                        k = {
                                            ground: K,
                                            hip: Math.max(0, c),
                                            chest: Math.max(0, r),
                                            hand: M,
                                            sync: G
                                        },
                                        J = F.slapImpulse * Math.pow(U, F.slapCurve) + 12,
                                        l = {
                                            x: w.x / M * J,
                                            y: w.y / M * J + J * .1,
                                            z: w.z / M * J
                                        },
                                        d = B.name === "head",
                                        u = Math.round((2 + F.slapDamage * U) * (d ? 1.6 : 1));
                                    C.receiveHit(B.name, l, D, u, U), U > .6 && C.carry && this.releaseCarry(C), I.hit = !0, A.lastChain = k, C.lastHitBy = A, C.lastHitT = this.time, this.events.push({
                                        type: "slap",
                                        pos: {
                                            x: D.x,
                                            y: D.y,
                                            z: D.z
                                        },
                                        power: U,
                                        dmg: u,
                                        head: d,
                                        from: A.index,
                                        to: C.index,
                                        t: this.time,
                                        chain: k,
                                        dir: {
                                            x: l.x / J,
                                            y: l.y / J,
                                            z: l.z / J
                                        },
                                        ko: C.ko
                                    });
                                    break
                                }
                            }
                }
        }
        resetProps() {
            for (let A of this.props) A.broken || (A.rb.setTranslation(A.home, !0), A.rb.setRotation(A.homeQ || {
                x: 0,
                y: 0,
                z: 0,
                w: 1
            }, !0), A.rb.setLinvel({
                x: 0,
                y: 0,
                z: 0
            }, !0), A.rb.setAngvel({
                x: 0,
                y: 0,
                z: 0
            }, !0))
        }
    };
var JC = (Q, A) => Math.hypot(A.x - Q.x, A.z - Q.z),
    rk = {
        x: -6.9,
        z: -2
    },
    Gk = {
        x: -6.9,
        z: 5.6
    },
    gR = {
        x: -5.4,
        z: -2.5
    };

function Nk(Q, A) {
    let I = A.level ?? 0;
    if (JB(Q)) return I === 1 ? {
        x: Q.z > 4.3 ? -5.8 : -6.9,
        z: 6
    } : {
        x: -6.9,
        z: -2.3
    };
    let g = lB(Q);
    return g === I ? A : g === 0 ? JC(Q, rk) < .9 ? {
        x: -6.9,
        z: 6
    } : Q.x < -5.7 && Q.z > -1.6 ? gR : rk : JC(Q, Gk) < .8 || Q.x < -6.25 ? {
        x: -6.9,
        z: -2.3
    } : Gk
}
var CR = (Q, A) => JB(Q) && JB(A) || !JB(Q) && !JB(A) && lB(Q) === lB(A);

function QR(Q, A, I, g = Math.random) {
    let C = Q.bot;
    C.tgtT = (C.tgtT || 0) - I;
    let B = C.target,
        E = s => s && s !== Q && !s.ko && A.humans.includes(s) && (s.role === void 0 || s.role === "fighter" || s.role === "player" || s === Q.lastHitBy);
    if (Q.lastHitBy && E(Q.lastHitBy) && A.time - (Q.lastHitT || -9) < .5 && Q.lastHitBy !== B && g() < .7) return C.target = Q.lastHitBy, C.tgtT = 3 + g() * 3, C.target;
    if (E(B) && C.tgtT > 0 && B.state !== "au sol") return B;
    let i = Q.parts.trunk.rb.translation(),
        o = null,
        D = 1e9;
    for (let s of A.humans) {
        if (!E(s)) continue;
        let t = s.parts.trunk.rb.translation(),
            e = JC(i, t) + 2 * Math.abs(lB(i) - lB(t)) + g() * 2.5 + (s.state === "au sol" ? 3 : 0) + (s === B ? -.5 : 0) + (s.role === "player" ? -1.5 : 0);
        e < D && (D = e, o = s)
    }
    return C.target = o, C.tgtT = 4 + g() * 5, o
}

function hn(Q, A, I, g = Math.random, C = null) {
    let B = Q.bot || (Q.bot = {
        mode: "approach",
        t: 0,
        charge: .5,
        side: "slapL",
        wait: 1 + g() * 2,
        goal: null,
        aggro: .5 + g() * .5
    });
    B.t += I, C && C.humans.length > 2 && (A = QR(Q, C, I, g) || A);
    let E = Q.input;
    if (E.slapL = !1, E.slapR = !1, E.x = 0, E.z = 0, E.grab = !1, E.drink = !1, E.sprint = !1, E.grabTarget = null, E.push = !1, E.attack = !1, E.aimYaw = null, E.aimPitch = 0, B.mode === "drink" && Q.state !== "au sol" && (E.drink = !0), Q.state !== "debout" || Q.ko) {
        B.mode !== "drink" && (B.mode = "approach");
        return
    }
    let i = Q.parts.trunk.rb.translation(),
        o = Q.arms.find(S => S.hold),
        D = (S, y = 1) => {
            let w = S.x - i.x,
                M = S.z - i.z,
                n = Math.hypot(w, M) || 1;
            return E.x = w / n * y, E.z = M / n * y, n
        },
        s = S => {
            let y = Q.parts.trunk.rb.rotation(),
                w = 2 * (y.x * y.z + y.w * y.y),
                M = 1 - 2 * (y.x * y.x + y.y * y.y),
                n = S.x - i.x,
                K = S.z - i.z;
            return Math.abs(Math.atan2(n * M - K * w, n * w + K * M))
        };
    if (C && !o && B.mode !== "drink" && B.mode !== "fetch" && (Q.energy < 35 || Q.hp < 25) && g() < I * 1.5) {
        let S = $S(C, i, y => y.full && !y.heldBy && !y.broken, 6);
        S && (B.mode = "fetch", B.goal = S, B.purpose = "drink", B.t = 0)
    }
    if (C && !o && !Q.carry && B.mode === "approach" && A && JC(i, A.parts.trunk.rb.translation()) > 2.5 && g() < I * .6 * B.aggro) {
        let y = g() < .35 ? $S(C, i, w => (w.kind === "chaise" || w.kind === "tabouret") && !w.heldBy && !w.broken, 3) : $S(C, i, w => (w.kind === "bouteille" || w.kind === "verre") && !w.heldBy && !w.broken, 3.5);
        y && (B.mode = "fetch", B.goal = y, B.purpose = "throw", B.t = 0)
    }
    if (B.mode === "fetch") {
        let S = B.goal;
        if (!S || S.broken || S.heldBy && S.heldBy !== Q || B.t > 8) {
            B.mode = "approach", B.goal = null;
            return
        }
        let y = S.rb.translation();
        D(y, JC(i, y) > .9 ? 1 : .35) < .8 && (E.grab = Math.floor(B.t * 4) % 2 === 0, E.grabTarget = S), (Q.arms.some(M => M.hold) || Q.carry) && (B.mode = B.purpose === "drink" && !Q.carry ? "drink" : "carry", B.t = 0, B.goal = null);
        return
    }
    if (B.mode === "drink") {
        if (!o) {
            B.mode = "approach";
            return
        }
        if (o.hold.obj.full && B.t < 6) {
            E.drink = !0;
            return
        }
        E.grab = !0, B.mode = "cool", B.t = 0, B.wait = .5;
        return
    }
    if (!A) return;
    let t = A.parts.trunk.rb.translation(),
        e = JC(i, t),
        a = (o || Q.carry) && (B.mode === "carry" || B.mode === "throw") && e > 1.8 && e < 6;
    if (!CR(i, t) && Math.hypot(e, t.y - i.y) > 1.3 && !a) {
        let S = Nk(i, {
            x: t.x,
            z: t.z,
            level: JB(t) ? t.z > 2 ? 1 : 0 : lB(t)
        });
        B.tgtT = Math.max(B.tgtT || 0, 1.5), D(S, JB(i) ? .85 : 1), E.sprint = !1, B.mode = B.mode === "charge" ? "approach" : B.mode;
        return
    }
    if (B.aimErr = (B.aimErr || 0) + ((g() - .5) * .6 - (B.aimErr || 0)) * Math.min(1, I * 2), E.aimYaw = Math.atan2(t.x - i.x, t.z - i.z) + B.aimErr * .5, B.mode === "carry") {
        if (!o && !Q.carry) {
            B.mode = "approach";
            return
        }
        e > 5 ? D(t, 1) : e < 1.6 ? D({
            x: i.x - (t.x - i.x),
            z: i.z - (t.z - i.z)
        }, .4) : s(t) > .25 ? D(t, .15) : (B.mode = "throw", B.t = 0, B.charge = .6 + g() * .4, B.side = Q.carry || o.s > 0 ? "slapL" : "slapR"), B.t > 10 && (E.grab = !0, B.mode = "approach");
        return
    }
    if (B.mode === "throw") {
        s(t) > .2 && D(t, .1), E.attack = B.t < B.charge * 1.1, Q.carry && (E.aimYaw = Math.atan2(t.x - i.x, t.z - i.z), E.aimPitch = Math.min(.4, (e - 4) * .05)), B.t > B.charge * 1.1 + .6 && (B.mode = "cool", B.t = 0, B.wait = .8 + g());
        return
    }
    if (C && !o && !Q.carry && !Q.drag && B.mode === "approach" && A && g() < I * .25 * B.aggro) {
        let S = A.parts.trunk.rb.translation(),
            y = JC(i, S);
        if (y > 1.6 && y < 4.5) {
            let w = Math.atan2(S.x - i.x, S.z - i.z),
                M = $S(C, i, n => n.drag && !n.heldBy && !n.broken && n.mass < 60 && (() => {
                    let K = n.rb.translation(),
                        c = Math.atan2(K.x - i.x, K.z - i.z) - w;
                    return c = Math.atan2(Math.sin(c), Math.cos(c)), Math.abs(c) < .7
                })(), 1.6);
            M && (B.mode = "heave", B.goal = M, B.t = 0)
        }
    }
    if (Q.drag && B.mode !== "heave") {
        E.grab = !Q._grabPrev;
        return
    }
    if (B.mode === "heave") {
        let S = B.goal;
        if (!S || S.heldBy && S.heldBy !== Q || B.t > 4) {
            B.mode = "approach", B.goal = null;
            return
        }
        let y = S.rb.translation();
        if (E.aimYaw = Math.atan2(y.x - i.x, y.z - i.z), !Q.drag) {
            JC(i, y) > 1 ? D(y, .6) : E.grab = B.t % 1 < .5;
            return
        }
        E.aimYaw = Math.atan2(t.x - i.x, t.z - i.z), E.attack = !0, (B.heaveT = (B.heaveT || 0) + I) > .5 && (E.attack = !1, E.shove = {
            x: t.x - y.x,
            z: t.z - y.z,
            amp: .7 + .3 * g(),
            speed: .6 + .4 * g()
        }, B.heaveT = 0, B.mode = "cool", B.t = 0, B.wait = .8, B.goal = null);
        return
    }
    if (B.mode === "approach") {
        if (e > 2.5 && Q.energy > 50 && g() < .6 && (E.sprint = !0), B.rush === void 0 && (B.rush = g() < .3), B.rush && e < 3.5 && e > 1.2 && Q.energy > 30) {
            E.sprint = !0, D(t, 1), e < 1.7 && (E.attack = !0, B.rush = !1);
            return
        }
        e > 1.05 ? D(t, 1) : s(t) < .5 && B.t > B.wait ? (B.mode = "charge", B.t = 0, B.charge = .25 + g() * .75 * B.aggro, B.strafe = (g() - .5) * 2, B.rush = void 0) : e < .8 ? D({
            x: i.x - (t.x - i.x),
            z: i.z - (t.z - i.z)
        }, .4) : D(t, .3)
    } else if (B.mode === "charge") {
        E.attack = !0;
        let S = Math.cos(E.aimYaw) * B.strafe * .4,
            y = -Math.sin(E.aimYaw) * B.strafe * .4;
        e > 1.15 ? (D(t, .6), E.x += S, E.z += y) : e < .85 ? D({
            x: i.x - (t.x - i.x),
            z: i.z - (t.z - i.z)
        }, .4) : (E.x = S, E.z = y), B.t > B.charge * 1.1 && (E.attack = !1), B.t > B.charge * 1.1 && (B.mode = "cool", B.t = 0, B.wait = .8 + g() * 2.2)
    } else B.mode === "cool" && B.t > B.wait && (B.mode = "approach", B.t = 0)
}

function $S(Q, A, I, g) {
    let C = null,
        B = g,
        E = A.y !== void 0 ? lB(A) : 0;
    for (let i of Q.props) {
        if (!I(i)) continue;
        let o = i.rb.translation(),
            D = o.y > NB.h - .3 ? 1 : 0;
        if (D !== E || D === 0 && (o.y > 1.9 || o.z > 6.25) || D === 1 && o.y > NB.h + 1.3) continue;
        let s = JC(A, o);
        s < B && (B = s, C = i)
    }
    return C
}
var BR = {
        cheer: ["Vas-y !", "Cogne-le !", "Ouais !", "Bagarre !", "Encore !", "H\xE9 h\xE9 !", "Allez !"],
        fear: ["Attention !", "Ouh l\xE0 !", "Pas moi !", "Au secours !", "H\xE9, doucement !"],
        angry: ["Tu vas voir !", "\xC7a va pas, non ?", "Toi, viens l\xE0 !"],
        sit: ["\xC0 la tienne !", "Encore un verre\u2026", "H\xE9, regarde \xE7a !", "Ha ha !"]
    },
    ER = (Q, A) => Q[Math.floor(A() * Q.length) % Q.length];

function iE(Q, A, I, g, C = 1) {
    !Q || g() > C || A._shoutT && Q.time - A._shoutT < 2.5 || (A._shoutT = Q.time, Q.events.push({
        type: "shout",
        who: A.index,
        text: ER(BR[I], g),
        kind: I,
        t: Q.time
    }))
}
var lk = Q => (Q.role === "fighter" || Q.role === "player") && !Q.ko;

function Jk(Q, A) {
    let I = Q.parts.trunk.rb.translation(),
        g = null,
        C = 1e9;
    for (let B of A.humans) {
        if (B === Q || !lk(B) || B.state === "au sol" && B.stateTime > 3) continue;
        let E = B.parts.trunk.rb.translation(),
            i = B.bot?.target,
            o = i && i.parts ? (() => {
                let s = i.parts.trunk.rb.translation();
                return {
                    x: (E.x + s.x) / 2,
                    z: (E.z + s.z) / 2
                }
            })() : {
                x: E.x,
                z: E.z
            },
            D = JC(I, o);
        D < C && (C = D, g = {
            x: o.x,
            z: o.z,
            dist: D,
            who: B
        })
    }
    return g
}

function Rk(Q, A) {
    let I = Q.parts.trunk.rb.translation(),
        g = null,
        C = 1e9;
    for (let B of A.humans) {
        if (B === Q || !lk(B)) continue;
        let E = JC(I, B.parts.trunk.rb.translation());
        E < C && (C = E, g = B)
    }
    return g ? {
        h: g,
        dist: C
    } : null
}

function en(Q, A, I) {
    let g = Q.parts.trunk.rb.translation();
    for (let C of A.recentEvents || [])
        if (C.pos && A.time - C.t < 1 && Math.hypot(C.pos.x - g.x, C.pos.z - g.z) < I) return C;
    return null
}
var ne = 7,
    tn = (Q, A = 0) => A === 1 ? {
        x: Math.max(-5.9, Math.min(ne - .2, Q.x)),
        z: Math.max(5.35, Math.min(7, Q.z))
    } : {
        x: Math.max(-ne + .6, Math.min(ne - .6, Q.x)),
        z: Math.max(-ne + 2.4, Math.min(ne - 2.3, Q.z))
    };

function Yk(Q, A, I, g = Math.random, C = null) {
    return Q.role === "fighter" ? hn(Q, C, I, g, A) : Q.role === "seated" ? iR(Q, A, I, g) : oR(Q, A, I, g)
}

function iR(Q, A, I, g) {
    let C = Q.bot || (Q.bot = {
        t: 0,
        emoT: 0,
        emo: "drink",
        nervous: .5 + g() * .5
    });
    C.t += I, C.emoT -= I;
    let B = Q.input;
    if (B.x = B.z = 0, B.attack = !1, B.standUp = !1, B.aimYaw = null, !Q.seat) {
        Q.role = "spectator", Q.bot = {
            t: 0,
            mode: "flee",
            fleeT: 2 + g() * 2
        };
        return
    }
    Q.homeChair = Q.seat.chair;
    let E = Q.parts.trunk.rb.translation(),
        i = Jk(Q, A),
        o = Rk(Q, A),
        D = A.props.filter(e => e.kind === "table")[Q.seat.chair.table],
        s = D && Math.hypot(D.rb.translation().x - (D._t0x ??= D.rb.translation().x), D.rb.translation().z - (D._t0z ??= D.rb.translation().z)) > .6;
    if (o && o.dist < .55 + .45 * C.nervous || Q.lastHitT && A.time - Q.lastHitT < .3 || s) {
        iE(A, Q, Q.lastHitBy ? "angry" : "fear", g, .8), B.standUp = !0;
        return
    }
    if (en(Q, A, 5) && C.emoT < 1 ? (C.emo = g() < .65 ? "cheer" : g() < .5 ? "point" : "cover", C.emoT = 1.2 + g(), C.emo === "cheer" && iE(A, Q, "cheer", g, .35)) : C.emoT <= 0 && (C.emo = i && i.dist < 7 && g() < .5 ? null : g() < .5 ? "drink" : "chat", C.emoT = 2 + g() * 4, C.emo === "drink" && g() < .15 && iE(A, Q, "sit", g, .5)), B.emote = C.emo, i && i.dist < 8 && (C.emo === null || C.emo === "cheer" || C.emo === "point" || C.emo === "cover")) B.lookAt = {
        x: i.x,
        z: i.z
    };
    else if (D) {
        let e = D.rb.translation();
        B.lookAt = C.emo === "chat" ? {
            x: e.x + Math.sin(C.t * .3 + Q.index) * .8,
            z: e.z + Math.cos(C.t * .3 + Q.index) * .8
        } : {
            x: e.x,
            z: e.z
        }
    }
}

function oR(Q, A, I, g) {
    let C = Q.bot || (Q.bot = {
        t: 0,
        mode: "mingle"
    });
    C.t += I, C.emoT = (C.emoT || 0) - I, C.brave === void 0 && (C.brave = g(), C.ring = 2.4 + g() * 1.4, C.angle = g() * Math.PI * 2);
    let B = Q.input;
    if (B.x = B.z = 0, B.attack = !1, B.sprint = !1, B.aimYaw = null, B.faceYaw = null, B.grab = !1, B.lookAt = null, Q.state !== "debout" || Q.ko) {
        B.emote = null;
        return
    }
    let E = Q.parts.trunk.rb.translation(),
        i = (y, w = 1) => {
            let M = y.x - E.x,
                n = y.z - E.z,
                K = Math.hypot(M, n) || 1;
            return B.x = M / K * w, B.z = n / K * w, K
        },
        o = y => {
            B.faceYaw = Math.atan2(y.x - E.x, y.z - E.z)
        };
    C.floor === void 0 && (C.floor = Q.floor || 0);
    let D = Jk(Q, A),
        s = Rk(Q, A),
        t = JB(E) ? -1 : lB(E);
    if (C.floor === 1 && t === 0 && (C.floor = 0), C.floor === 1 && t === -1) {
        i(Nk(E, {
            x: 0,
            z: 6,
            level: 1
        }), .8);
        return
    }
    let e = C.floor === 1 ? 1 : 0;
    if (Q.lastHitT && A.time - Q.lastHitT < .4 && C.mode !== "flee") {
        if (C.brave > .6 && Q.lastHitBy && Q.lastHitBy.role !== "seated") {
            Q.role = "fighter", Q.bot = {
                mode: "approach",
                t: 0,
                wait: .3,
                aggro: .7 + g() * .3,
                target: Q.lastHitBy,
                tgtT: 6
            }, iE(A, Q, "angry", g), B.emote = null;
            return
        }
        C.mode = "flee", C.fleeT = 1.5 + g() * 2, iE(A, Q, "fear", g)
    }
    if (C.mode === "flee") {
        C.fleeT -= I;
        let y = s ? s.h.parts.trunk.rb.translation() : D || E,
            w = tn({
                x: E.x + (E.x - y.x) * 3,
                z: E.z + (E.z - y.z) * 3
            }, e);
        i(w, 1), B.sprint = C.fleeT > .8, B.emote = "cover", C.fleeT <= 0 && (C.mode = "mingle");
        return
    }
    if (s && s.dist < 1.5) {
        let y = s.h.parts.trunk.rb.translation();
        i({
            x: E.x + (E.x - y.x),
            z: E.z + (E.z - y.z)
        }, .8), o(y), B.emote = "cover", s.dist < 1 && iE(A, Q, "fear", g, .3);
        return
    }
    C.calm = (C.calm || 0) + I, s && s.dist < 2.5 && (C.calm = 0);
    let a = Q.homeChair;
    if (a && C.calm > 5 && !a.occupant && !a.heldBy) {
        let y = a.rb.rotation();
        if (1 - 2 * (y.x * y.x + y.z * y.z) > .9) {
            let M = a.rb.translation(),
                n = {
                    x: Math.sin(a.seatYaw),
                    z: Math.cos(a.seatYaw)
                },
                K = {
                    x: M.x + n.x * .55,
                    z: M.z + n.z * .55
                };
            i(K, .5) < .35 && (B.x = B.z = 0, Q.sitOn(a, A.world, A.R), Q.role = "seated", Q.bot = null), B.emote = null;
            return
        }
    }
    if (e === 1 && D && D.dist < 13) {
        C.mode = "watch", C.railX === void 0 && (C.railX = (g() - .5) * 2.4);
        let y = tn({
                x: D.x + C.railX,
                z: 5.4
            }, 1),
            w = JC(E, y);
        w > .35 && i(y, Math.min(.6, w * .6)), o({
            x: D.x,
            z: D.z
        }), en(Q, A, 9) && C.emoT < .6 ? (B.emote = g() < .75 ? "cheer" : "point", C.emoT = 1.3 + g(), iE(A, Q, "cheer", g, .45)) : C.emoT <= 0 && (B.emote = g() < .5 ? "cheer" : g() < .5 ? "point" : null, C.emoT = 1 + g() * 2);
        return
    }
    if (e === 0 && D && D.dist < 8) {
        C.mode = "watch", C.angle += (g() - .5) * I * .4;
        let y = Math.atan2(E.x - D.x, E.z - D.z);
        C.angle += Math.atan2(Math.sin(y - C.angle), Math.cos(y - C.angle)) * Math.min(1, I * .8);
        let w = tn({
                x: D.x + Math.sin(C.angle) * C.ring,
                z: D.z + Math.cos(C.angle) * C.ring
            }),
            M = JC(E, w);
        M > .4 && i(w, Math.min(.55, M * .5)), o(D), en(Q, A, 6) && C.emoT < .6 ? (B.emote = g() < .7 ? "cheer" : "point", C.emoT = 1.3 + g(), iE(A, Q, "cheer", g, .4)) : C.emoT <= 0 && (B.emote = g() < .4 ? "cheer" : g() < .5 ? "point" : null, C.emoT = 1 + g() * 2);
        return
    }
    if (C.mode = "mingle", !C.goal || C.t > C.goalT) {
        let y = e === 1 ? [{
            x: -5 + g() * 4,
            z: 5.5 + g()
        }, {
            x: 1 + g() * 2,
            z: 5.6
        }, {
            x: 5 + g(),
            z: 5.8 + g() * .6
        }] : [{
            x: -3 + g() * 5,
            z: 4.6
        }, {
            x: -2.5 + g() * 2,
            z: 2.8 + g()
        }, {
            x: 1 + g() * 2,
            z: 2.6 + g()
        }, {
            x: -3.3 + g(),
            z: -4.6
        }, {
            x: 5.2 + g(),
            z: -1 + g() * 2
        }];
        C.goal = y[Math.floor(g() * y.length) % y.length], C.t = 0, C.goalT = 6 + g() * 8
    }
    if (JC(E, C.goal) > .5) i(C.goal, .45), B.emote = null;
    else {
        let y = null,
            w = 3;
        for (let M of A.humans) {
            if (M === Q) continue;
            let n = JC(E, M.parts.trunk.rb.translation());
            n < w && (w = n, y = M)
        }
        y && o(y.parts.trunk.rb.translation()), C.emoT <= 0 && (B.emote = y && g() < .65 ? "chat" : "drink", C.emoT = 2 + g() * 3)
    }
}

function pk(Q, A, I = Math.random, g = {
    spectators: 4,
    seated: 6
}) {
    let C = {
            fighter: [4882384, 5221994, 11553456],
            spectator: [9071162, 6978138, 8010298, 5921402],
            seated: [10127978, 5925514, 9067082, 6982250, 8022682, 10514496]
        },
        B = [5913114, 2763306, 9071162, 13152394, 4860442],
        E = [],
        i = (s, t, e, a, S = 0) => {
            let y = Q.addHuman({
                position: {
                    x: t.x,
                    y: S,
                    z: t.z
                },
                heading: e,
                color: C[s][a % C[s].length]
            });
            return y.role = s, y.hat = B[y.index * 3 % B.length], E.push(y), y
        };
    [
        [-1.5, 2, 2.6],
        [2, 1.2, -2.2],
        [.8, -3.2, .3]
    ].forEach(([s, t, e], a) => i("fighter", {
        x: s,
        z: t
    }, e, a)), [
        [-1.6, 5.6, Math.PI, 1],
        [2.4, 5.7, Math.PI, 1],
        [3.6, .5, -1.4, 0],
        [-3.6, -4.4, 1, 0]
    ].slice(0, g.spectators).forEach(([s, t, e, a], S) => {
        let y = i("spectator", {
            x: s,
            z: t
        }, e, S, a ? NB.h : 0);
        y.floor = a
    });
    let o = Q.props.filter(s => s.kind === "chaise" && s.seatTop);
    return [...o.filter(s => s.table === 1), ...o.filter(s => s.table === 4).slice(0, 2), ...o.filter(s => s.table === 0).slice(0, 1)].slice(0, Math.max(0, Math.min(g.seated, 14 - Q.humans.length))).forEach((s, t) => {
        let e = s.rb.translation(),
            a = {
                x: Math.sin(s.seatYaw),
                z: Math.cos(s.seatYaw)
            };
        i("seated", {
            x: e.x + a.x * .55,
            z: e.z + a.z * .55
        }, s.seatYaw, t).sitOn(s, Q.world, A)
    }), E
}


export {F,Lg,II,_S,zS,eC,NB,pk,Yk,hn,QR,Rk,Jk,lB,JB,bC,$g,IR,Kk,kk,AI,Ng};
