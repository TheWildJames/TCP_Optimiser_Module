#!/system/bin/sh

MODPATH="${0%/*}"
[ "$MODPATH" = "$0" ] && MODPATH="$(pwd)"

# On a fresh hot install no boot has captured the defaults yet; save the
# current values before service.sh --hot changes them.
if [ ! -f "$MODPATH/.default_cc" ]; then
	DEFAULT_CC="$(cat /proc/sys/net/ipv4/tcp_congestion_control 2>/dev/null)"
	[ -z "$DEFAULT_CC" ] && DEFAULT_CC="cubic"
	echo "$DEFAULT_CC" > "$MODPATH/.default_cc"
fi

if [ ! -f "$MODPATH/.default_qdisc" ]; then
	DEFAULT_QDISC="$(cat /proc/sys/net/core/default_qdisc 2>/dev/null)"
	[ -z "$DEFAULT_QDISC" ] && DEFAULT_QDISC="pfifo_fast"
	echo "$DEFAULT_QDISC" > "$MODPATH/.default_qdisc"
fi

# Apply sysctls, congestion control and qdisc right now
sh "$MODPATH/service.sh" --hot
