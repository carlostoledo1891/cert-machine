import json
a=json.load(open('answer.json'));g=json.load(open('given.json'))
S=[set(b) for b in a]
print(len(a),all(len(s)==9==len(b) and min(b)>=0 and max(b)<64 for s,b in zip(S,a)),all(len(S[i]&S[j])<=1 for i in range(len(S)) for j in range(i)),all(set(b) in S for b in g))
